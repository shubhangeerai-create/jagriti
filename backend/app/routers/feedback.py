from datetime import datetime, timezone

from fastapi import APIRouter, Depends

from app.db.mongo import get_db
from app.schemas.scheme import FeedbackIn

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


@router.post("", status_code=201)
async def submit_feedback(body: FeedbackIn, db=Depends(get_db)):
    await db.feedback.insert_one({**body.model_dump(), "created_at": datetime.now(timezone.utc)})
    return {"message": "Thank you. Your message has been received."}
