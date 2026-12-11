import math
import re

from fastapi import APIRouter, Depends, HTTPException, Query

from app.db.mongo import get_db

router = APIRouter(prefix="/api", tags=["Schemes"])
SEARCH_FIELDS = ("name.en", "name.hi", "desc.en", "desc.hi", "dept.en", "category")


@router.get("/categories")
async def list_categories(db=Depends(get_db)):
    return await db.categories.find({}, {"_id": 0}).sort("key", 1).to_list(100)


@router.get("/schemes")
async def list_schemes(
    q: str = Query("", max_length=100), category: str = "", state: str = "", group: str = "",
    elig: str = Query("", pattern="^(|income|open)$"), sort: str = Query("name", pattern="^(name|category)$"),
    page: int = Query(1, ge=1), page_size: int = Query(6, ge=1, le=50), db=Depends(get_db),
):
    conds = []
    if q.strip():
        rx = {"$regex": re.escape(q.strip()), "$options": "i"}  # escaped, so users cannot inject patterns
        conds.append({"$or": [{f: rx} for f in SEARCH_FIELDS]})
    if category:
        conds.append({"category": category})
    if state:
        conds.append({"$or": [{"states": None}, {"states": state}]})  # national schemes match every state
    if group:
        conds.append({"groups": group})
    if elig == "income":
        conds.append({"rules.maxBand": {"$exists": True}})
    if elig == "open":
        conds.append({"rules.maxBand": {"$exists": False}})
    flt = {"$and": conds} if conds else {}
    order = [("category", 1), ("name.en", 1)] if sort == "category" else [("name.en", 1)]
    total = await db.schemes.count_documents(flt)
    items = await db.schemes.find(flt, {"_id": 0}).sort(order).skip((page - 1) * page_size).limit(page_size).to_list(page_size)
    return {"items": items, "total": total, "page": page, "page_size": page_size, "pages": max(1, math.ceil(total / page_size))}


@router.get("/schemes/{scheme_id}")
async def get_scheme(scheme_id: str, db=Depends(get_db)):
    s = await db.schemes.find_one({"id": scheme_id}, {"_id": 0})
    if not s:
        raise HTTPException(404, "Scheme not found")
    return s
