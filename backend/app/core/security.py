from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.core.config import get_settings


def _b(p: str) -> bytes:
    return p.encode("utf-8")[:72]  # bcrypt only reads the first 72 bytes


def hash_password(p: str) -> str:
    return bcrypt.hashpw(_b(p), bcrypt.gensalt()).decode()


def verify_password(p: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(_b(p), hashed.encode())
    except ValueError:
        return False


def create_token(sub: str, minutes: int | None = None, **extra) -> str:
    s = get_settings()
    exp = datetime.now(timezone.utc) + timedelta(minutes=minutes or s.jwt_expire_minutes)
    return jwt.encode({"sub": sub, "exp": exp, **extra}, s.jwt_secret, algorithm=s.jwt_algorithm)


def decode_token(token: str) -> dict:
    s = get_settings()
    return jwt.decode(token, s.jwt_secret, algorithms=[s.jwt_algorithm])


DUMMY_HASH = hash_password("not-a-real-password")  # used to keep login timing similar for unknown emails
