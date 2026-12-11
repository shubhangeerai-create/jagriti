from collections import Counter
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import DuplicateKeyError

from app.core.deps import require_admin
from app.db.mongo import get_db
from app.schemas.scheme import CategoryIn, CategoryUpdateIn, SchemeIn
from app.schemas.user import RoleIn
from app.utils import slugify, to_oid, user_out

router = APIRouter(prefix="/api/admin", tags=["Admin"], dependencies=[Depends(require_admin)])


def _doc(body: SchemeIn) -> dict:
    d = body.model_dump(mode="json")
    d["rules"] = {k: v for k, v in d["rules"].items() if v is not None}
    d.pop("id", None)
    return d


async def _check_category(db, key):
    if not await db.categories.find_one({"key": key}):
        raise HTTPException(422, f"Unknown category '{key}'. Create it first under /api/admin/categories")


# ---------- Schemes ----------
@router.post("/schemes", status_code=201)
async def create_scheme(body: SchemeIn, db=Depends(get_db)):
    slug = body.id or slugify(body.name.en)
    if not slug:
        raise HTTPException(422, "Could not make an id from the name. Please give an id.")
    await _check_category(db, body.category)
    doc = {**_doc(body), "id": slug, "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)}
    try:
        await db.schemes.insert_one(doc)
    except DuplicateKeyError:
        raise HTTPException(409, "A scheme with this id already exists")
    doc.pop("_id", None)
    return doc


@router.put("/schemes/{scheme_id}")
async def update_scheme(scheme_id: str, body: SchemeIn, db=Depends(get_db)):
    await _check_category(db, body.category)
    res = await db.schemes.update_one({"id": scheme_id}, {"$set": {**_doc(body), "updated_at": datetime.now(timezone.utc)}})
    if not res.matched_count:
        raise HTTPException(404, "Scheme not found")
    return await db.schemes.find_one({"id": scheme_id}, {"_id": 0})


@router.delete("/schemes/{scheme_id}")
async def delete_scheme(scheme_id: str, db=Depends(get_db)):
    res = await db.schemes.delete_one({"id": scheme_id})
    if not res.deleted_count:
        raise HTTPException(404, "Scheme not found")
    await db.saved_schemes.delete_many({"scheme_id": scheme_id})
    return {"deleted": scheme_id}


# ---------- Categories ----------
@router.post("/categories", status_code=201)
async def create_category(body: CategoryIn, db=Depends(get_db)):
    try:
        await db.categories.insert_one(body.model_dump())
    except DuplicateKeyError:
        raise HTTPException(409, "This category already exists")
    return body.model_dump()


@router.put("/categories/{key}")
async def update_category(key: str, body: CategoryUpdateIn, db=Depends(get_db)):
    res = await db.categories.update_one({"key": key}, {"$set": {"name": body.name.model_dump()}})
    if not res.matched_count:
        raise HTTPException(404, "Category not found")
    return await db.categories.find_one({"key": key}, {"_id": 0})


@router.delete("/categories/{key}")
async def delete_category(key: str, db=Depends(get_db)):
    if await db.schemes.find_one({"category": key}, {"_id": 1}):
        raise HTTPException(409, "Schemes still use this category. Move or delete them first.")
    res = await db.categories.delete_one({"key": key})
    if not res.deleted_count:
        raise HTTPException(404, "Category not found")
    return {"deleted": key}


# ---------- Users ----------
@router.get("/users")
async def list_users(db=Depends(get_db)):
    return [user_out(u) async for u in db.users.find({}).sort("created_at", -1).limit(500)]


@router.put("/users/{user_id}/role")
async def set_role(user_id: str, body: RoleIn, admin=Depends(require_admin), db=Depends(get_db)):
    oid = to_oid(user_id)
    if oid == admin["_id"]:
        raise HTTPException(400, "You cannot change your own role")
    res = await db.users.update_one({"_id": oid}, {"$set": {"role": body.role}})
    if not res.matched_count:
        raise HTTPException(404, "User not found")
    return user_out(await db.users.find_one({"_id": oid}))


@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin=Depends(require_admin), db=Depends(get_db)):
    oid = to_oid(user_id)
    if oid == admin["_id"]:
        raise HTTPException(400, "You cannot delete your own account")
    res = await db.users.delete_one({"_id": oid})
    if not res.deleted_count:
        raise HTTPException(404, "User not found")
    await db.saved_schemes.delete_many({"user_id": user_id})
    return {"deleted": user_id}


# ---------- Feedback and stats ----------
@router.get("/feedback")
async def list_feedback(db=Depends(get_db)):
    return [{**{k: v for k, v in f.items() if k != "_id"}, "id": str(f["_id"])} async for f in db.feedback.find({}).sort("created_at", -1).limit(500)]


@router.get("/stats")
async def stats(db=Depends(get_db)):
    by_cat = Counter([s["category"] async for s in db.schemes.find({}, {"category": 1, "_id": 0})])
    return {
        "users": await db.users.count_documents({}),
        "admins": await db.users.count_documents({"role": "admin"}),
        "schemes": await db.schemes.count_documents({}),
        "saved": await db.saved_schemes.count_documents({}),
        "feedback": await db.feedback.count_documents({}),
        "schemes_by_category": dict(by_cat),
    }
