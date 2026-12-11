from typing import Annotated, Literal

from pydantic import BeforeValidator

from app.utils import clean_text

Clean = Annotated[str, BeforeValidator(clean_text)]  # strips HTML tags and spaces before other checks
Lang = Literal["en", "hi"]
