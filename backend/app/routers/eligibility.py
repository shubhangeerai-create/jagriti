from fastapi import APIRouter, Depends

from app.db.mongo import get_db
from app.schemas.scheme import EligibilityIn

router = APIRouter(prefix="/api/eligibility", tags=["Eligibility"])
AGE = {"u18": (0, 17), "a18": (18, 35), "a36": (36, 59), "a60": (60, 120)}
BAND = {"b1": 0, "b3": 1, "b6": 2, "a6": 3}


def match(scheme: dict, f: EligibilityIn):
    """Same rules as the frontend checker. Returns the list of reasons, or None if a rule clearly fails."""
    r = scheme.get("rules") or {}
    why = []
    if r.get("categories"):
        if f.category in r["categories"]: why.append("category")
        else: return None
    if r.get("occupations"):
        if f.occupation in r["occupations"]: why.append("occupation")
        else: return None
    if r.get("minAge") is not None or r.get("maxAge") is not None:
        lo, hi = AGE[f.age]
        if hi < (r.get("minAge") or 0) or lo > (r.get("maxAge") if r.get("maxAge") is not None else 120): return None
        why.append("age")
    if r.get("maxBand") is not None:
        if BAND[f.income] <= r["maxBand"]: why.append("income")
        else: return None
    if r.get("gender") and f.gender:
        if f.gender == r["gender"]: why.append("gender")
        else: return None
    return why or ["open"]


@router.post("/match")
async def match_schemes(body: EligibilityIn, db=Depends(get_db)):
    out = []
    async for s in db.schemes.find({}, {"_id": 0}):
        if s.get("states") and body.state not in s["states"]:
            continue  # state-specific scheme for another state
        why = match(s, body)
        if why is not None:
            out.append({"scheme": s, "why": why})
    out.sort(key=lambda x: -len(x["why"]))
    return {
        "results": out,
        "disclaimer": "This is only a guide. Final eligibility is decided by the government department that runs each scheme.",
    }
