import re

from pydantic import BaseModel, EmailStr, Field, field_validator

from app.schemas.common import Clean, Lang


def _check_pw(v: str) -> str:
    if not (re.search(r"[A-Za-z]", v) and re.search(r"\d", v)):
        raise ValueError("Password must contain at least one letter and one number")
    return v


class RegisterIn(BaseModel):
    name: Clean = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    preferred_language: Lang = "en"

    _lower = field_validator("email")(lambda cls, v: v.lower())
    _strong = field_validator("password")(lambda cls, v: _check_pw(v))


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)

    _lower = field_validator("email")(lambda cls, v: v.lower())


class ForgotIn(BaseModel):
    email: EmailStr


class ResetIn(BaseModel):
    token: str = Field(min_length=10, max_length=2000)
    new_password: str = Field(min_length=8, max_length=72)

    _strong = field_validator("new_password")(lambda cls, v: _check_pw(v))


class PreferencesIn(BaseModel):
    state: Clean | None = Field(default=None, max_length=60)
    categories: list[Clean] = Field(default_factory=list, max_length=8)


class ProfileUpdateIn(BaseModel):
    name: Clean | None = Field(default=None, min_length=2, max_length=80)
    preferred_language: Lang | None = None
    preferences: PreferencesIn | None = None


class RecentIn(BaseModel):
    scheme_id: str = Field(min_length=1, max_length=80)


class RoleIn(BaseModel):
    role: str = Field(pattern="^(user|admin)$")
