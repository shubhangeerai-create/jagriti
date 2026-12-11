import logging
from datetime import datetime, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException

from app.core.config import get_settings
from app.core.security import DUMMY_HASH, create_token, decode_token, hash_password, verify_password
from app.db.mongo import get_db
from app.schemas.user import ForgotIn, LoginIn, RegisterIn, ResetIn
from app.utils import to_oid, user_out

router = APIRouter(prefix="/api/auth", tags=["Auth"])
log = logging.getLogger("jagriti")


@router.post("/register", status_code=201)
async def register(body: RegisterIn, db=Depends(get_db)):
    if await db.users.find_one({"email": body.email}):
        raise HTTPException(409, "An account with this email already exists")
    doc = {
        "name": body.name, "email": body.email, "password_hash": hash_password(body.password),
        "preferred_language": body.preferred_language, "role": "user",  # public sign-up is never admin
        "preferences": {"state": None, "categories": []}, "recent": [],
        "created_at": datetime.now(timezone.utc),
    }
    res = await db.users.insert_one(doc)
    return {"access_token": create_token(str(res.inserted_id)), "token_type": "bearer", "user": user_out({**doc, "_id": res.inserted_id})}


@router.post("/login")
async def login(body: LoginIn, db=Depends(get_db)):
    user = await db.users.find_one({"email": body.email})
    ok = verify_password(body.password, user["password_hash"] if user else DUMMY_HASH)
    if not user or not ok:
        raise HTTPException(401, "Wrong email or password")
    return {"access_token": create_token(str(user["_id"])), "token_type": "bearer", "user": user_out(user)}


@router.post("/forgot-password")
async def forgot_password(body: ForgotIn, db=Depends(get_db)):
    """Always gives the same answer so nobody can discover which emails are registered.
    No email service is connected yet: in development the reset token is returned and logged."""
    s = get_settings()
    out = {"message": "If this email is registered, a password reset link will be sent."}
    user = await db.users.find_one({"email": body.email.lower()})
    if user:
        # 'pf' ties the token to the current password, so it stops working once the password changes
        token = create_token(str(user["_id"]), minutes=30, purpose="reset", pf=user["password_hash"][-12:])
        log.warning("Password reset token for %s: %s", body.email, token)
        if s.env == "development":
            out["dev_reset_token"] = token
    return out


@router.post("/reset-password")
async def reset_password(body: ResetIn, db=Depends(get_db)):
    bad = HTTPException(400, "This reset link is invalid or has expired")
    try:
        p = decode_token(body.token)
    except jwt.PyJWTError:
        raise bad
    if p.get("purpose") != "reset":
        raise bad
    user = await db.users.find_one({"_id": to_oid(p.get("sub"))})
    if not user or user["password_hash"][-12:] != p.get("pf"):
        raise bad
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"password_hash": hash_password(body.new_password)}})
    return {"message": "Password updated. You can log in now."}
