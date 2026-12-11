"""Fills the database with starter data. Safe to run again: it only adds what is missing.
Run from the backend folder:   python -m app.seed.seed
"""
import asyncio
import json
from datetime import datetime, timezone
from pathlib import Path

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.mongo import ensure_indexes, get_db

CATEGORIES = {
    "agriculture": ("Agriculture", "खेती-किसानी"), "education": ("Education", "शिक्षा"),
    "healthcare": ("Healthcare", "स्वास्थ्य"), "women": ("Women Empowerment", "महिला सशक्तिकरण"),
    "employment": ("Employment", "रोज़गार"), "housing": ("Housing", "आवास"),
    "finance": ("Financial Assistance", "आर्थिक सहायता"), "welfare": ("Social Welfare", "समाज कल्याण"),
}


async def run_seed(db) -> dict:
    now = datetime.now(timezone.utc)
    added = {"categories": 0, "schemes": 0, "admin": 0}
    for key, (en, hi) in CATEGORIES.items():
        r = await db.categories.update_one({"key": key}, {"$setOnInsert": {"key": key, "name": {"en": en, "hi": hi}}}, upsert=True)
        added["categories"] += 1 if r.upserted_id else 0
    for s in json.loads((Path(__file__).parent / "schemes.json").read_text(encoding="utf-8")):
        s.setdefault("states", None)
        r = await db.schemes.update_one({"id": s["id"]}, {"$setOnInsert": {**s, "created_at": now, "updated_at": now}}, upsert=True)
        added["schemes"] += 1 if r.upserted_id else 0
    cfg = get_settings()
    if cfg.admin_email and cfg.admin_password and not await db.users.find_one({"email": cfg.admin_email.lower()}):
        await db.users.insert_one({
            "name": "Administrator", "email": cfg.admin_email.lower(), "password_hash": hash_password(cfg.admin_password),
            "preferred_language": "en", "role": "admin", "preferences": {"state": None, "categories": []}, "recent": [], "created_at": now,
        })
        added["admin"] = 1
    return added


async def main():
    db = get_db()
    await ensure_indexes(db)
    print("Added:", await run_seed(db))


if __name__ == "__main__":
    asyncio.run(main())
