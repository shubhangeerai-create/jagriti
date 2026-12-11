import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.security import decode_token
from app.db.mongo import get_db
from app.utils import to_oid

bearer = HTTPBearer(auto_error=False)


async def get_current_user(creds: HTTPAuthorizationCredentials | None = Depends(bearer), db=Depends(get_db)):
    unauth = HTTPException(401, "Please log in again", headers={"WWW-Authenticate": "Bearer"})
    if not creds:
        raise unauth
    try:
        payload = decode_token(creds.credentials)
    except jwt.PyJWTError:
        raise unauth
    if payload.get("purpose"):  # password-reset tokens must never work as login tokens
        raise unauth
    user = await db.users.find_one({"_id": to_oid(payload.get("sub"))})
    if not user:
        raise unauth
    return user


async def require_admin(user=Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(403, "Admin access required")
    return user
