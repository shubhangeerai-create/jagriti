from fastapi import APIRouter, Depends, HTTPException
from pymongo.errors import DuplicateKeyError

from app.core.deps import get_current_user
from app.db.mongo import get_db

router = APIRouter(prefix="/api/saved", tags=["Saved schemes"])


@router.get("")
async def list_saved(user=Depends(get_current_user), db=Depends(get_db)):
    ids = [d["scheme_id"] async for d in db.saved_schemes.find({"user_id": str(user["_id"])})]
    return await db.schemes.find({"id": {"$in": ids}}, {"_id": 0}).sort("name.en", 1).to_list(500)


@router.post("/{scheme_id}", status_code=201)
async def save_scheme(scheme_id: str, user=Depends(get_current_user), db=Depends(get_db)):
    if not await db.schemes.find_one({"id": scheme_id}, {"_id": 1}):
        raise HTTPException(404, "Scheme not found")
    try:
        await db.saved_schemes.insert_one({"user_id": str(user["_id"]), "scheme_id": scheme_id})
    except DuplicateKeyError:
        pass  # saving twice is fine
    return {"saved": True}


@router.delete("/{scheme_id}")
async def unsave_scheme(scheme_id: str, user=Depends(get_current_user), db=Depends(get_db)):
    await db.saved_schemes.delete_one({"user_id": str(user["_id"]), "scheme_id": scheme_id})
    return {"saved": False}
