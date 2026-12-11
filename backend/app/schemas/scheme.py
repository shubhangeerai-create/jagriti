from typing import Literal

from pydantic import AnyHttpUrl, BaseModel, Field, field_validator, model_validator

from app.schemas.common import Clean

GROUPS = {"farmer", "student", "worker", "woman", "family", "entrepreneur"}
CATEGORIES_RULE = {"farmer", "student", "worker", "other"}
OCCUPATIONS = {"farmer", "labour", "artisan", "selfemployed", "student", "homemaker", "other"}


class L10n(BaseModel):
    en: Clean = Field(min_length=1, max_length=2000)
    hi: Clean = Field(default="", max_length=2000)

    @model_validator(mode="after")
    def fill_hi(self):
        if not self.hi:
            self.hi = self.en  # fall back to English when Hindi text is not given
        return self


class Rules(BaseModel):
    categories: list[str] | None = None
    occupations: list[str] | None = None
    minAge: int | None = Field(default=None, ge=0, le=120)
    maxAge: int | None = Field(default=None, ge=0, le=120)
    maxBand: int | None = Field(default=None, ge=0, le=3)  # 0:<1L  1:1-3L  2:3-6L  3:>6L
    gender: Literal["female", "male", "other"] | None = None

    @field_validator("categories")
    @classmethod
    def _c(cls, v):
        if v and not set(v) <= CATEGORIES_RULE:
            raise ValueError(f"categories must be from {sorted(CATEGORIES_RULE)}")
        return v

    @field_validator("occupations")
    @classmethod
    def _o(cls, v):
        if v and not set(v) <= OCCUPATIONS:
            raise ValueError(f"occupations must be from {sorted(OCCUPATIONS)}")
        return v


class SchemeIn(BaseModel):
    id: str | None = Field(default=None, pattern=r"^[a-z0-9-]{2,60}$")
    category: str = Field(min_length=2, max_length=40)
    groups: list[str] = []
    name: L10n
    desc: L10n
    eligibility: L10n
    benefits: L10n
    dept: L10n
    url: AnyHttpUrl
    lastVerified: str | None = Field(default=None, pattern=r"^\d{4}-\d{2}-\d{2}$")
    rules: Rules = Rules()
    objectives: Clean = Field(default="", max_length=2000)
    docs: list[Clean] = Field(default_factory=list, max_length=20)
    steps: list[Clean] = Field(default_factory=list, max_length=20)
    states: list[Clean] | None = None  # None = national scheme, shown for every state

    @field_validator("groups")
    @classmethod
    def _g(cls, v):
        if not set(v) <= GROUPS:
            raise ValueError(f"groups must be from {sorted(GROUPS)}")
        return v

    @field_validator("url")
    @classmethod
    def _https(cls, v):
        if v.scheme != "https":
            raise ValueError("Official URL must start with https://")
        return v


class CategoryIn(BaseModel):
    key: str = Field(pattern=r"^[a-z0-9-]{2,40}$")
    name: L10n


class CategoryUpdateIn(BaseModel):
    name: L10n


class EligibilityIn(BaseModel):
    age: Literal["u18", "a18", "a36", "a60"]
    state: Clean = Field(min_length=2, max_length=60)
    occupation: Literal["farmer", "labour", "artisan", "selfemployed", "student", "homemaker", "other"]
    income: Literal["b1", "b3", "b6", "a6"]
    gender: Literal["female", "male", "other"] | None = None
    category: Literal["farmer", "student", "worker", "other"]


class FeedbackIn(BaseModel):
    name: Clean = Field(min_length=2, max_length=80)
    email: str = Field(max_length=120, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    subject: Clean = Field(min_length=3, max_length=120)
    message: Clean = Field(min_length=10, max_length=2000)
