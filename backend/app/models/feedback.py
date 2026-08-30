from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class FeedbackRating:
    HELPFUL = "helpful"
    NOT_HELPFUL = "not_helpful"


class FeedbackCreate(BaseModel):
    message_id: str
    rating: str = Field(..., pattern="^(helpful|not_helpful)$")
    comment: Optional[str] = Field(default=None, max_length=500)


class FeedbackInDB(BaseModel):
    id: str = Field(alias="_id")
    message_id: str
    user_id: str
    rating: str
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


class FeedbackResponse(BaseModel):
    id: str
    message_id: str
    user_id: str
    rating: str
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True
