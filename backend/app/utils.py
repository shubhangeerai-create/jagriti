import re

from bson import ObjectId
from bson.errors import InvalidId
from fastapi import HTTPException

_TAG = re.compile(r"<[^>]*>")


def clean_text(v):
    """Remove HTML tags and control characters, trim spaces."""
    if not isinstance(v, str):
        return v
    return _TAG.sub("", v).replace("\x00", "").strip()


def to_oid(v) -> ObjectId:
    try:
        return ObjectId(v)
    except (InvalidId, TypeError):
        raise HTTPException(404, "Not found")


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60]


def user_out(u: dict) -> dict:
    return {
        "id": str(u["_id"]), "name": u["name"], "email": u["email"],
        "preferred_language": u.get("preferred_language", "en"), "role": u.get("role", "user"),
        "preferences": u.get("preferences", {"state": None, "categories": []}),
        "created_at": u.get("created_at"),
    }
