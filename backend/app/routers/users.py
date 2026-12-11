from fastapi import APIRouter, Depends, HTTPException

from app.core.deps import get_current_user
from app.db.mongo import get_db
from app.schemas.user import ProfileUpdateIn, RecentIn
from app.utils import user_out

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.get("/me")
async def me(user=Depends(get_current_user)):
    return user_out(user)


@router.put("/me")
async def update_me(body: ProfileUpdateIn, user=Depends(get_current_user), db=Depends(get_db)):
    changes = body.model_dump(exclude_none=True)
    if changes:
        await db.users.update_one({"_id": user["_id"]}, {"$set": changes})
    return user_out(await db.users.find_one({"_id": user["_id"]}))


@router.post("/me/recent")
async def add_recent(body: RecentIn, user=Depends(get_current_user), db=Depends(get_db)):
    if not await db.schemes.find_one({"id": body.scheme_id}, {"_id": 1}):
        raise HTTPException(404, "Scheme not found")
    recent = [body.scheme_id] + [x for x in user.get("recent", []) if x != body.scheme_id]
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"recent": recent[:10]}})
    return {"recent": recent[:10]}


@router.get("/me/recent")
async def get_recent(user=Depends(get_current_user), db=Depends(get_db)):
    ids = user.get("recent", [])
    found = {s["id"]: s async for s in db.schemes.find({"id": {"$in": ids}}, {"_id": 0})}
    return [found[i] for i in ids if i in found]
