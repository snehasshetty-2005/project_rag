from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class QuestionStatus:
    OPEN = "open"
    REVIEWED = "reviewed"
    RESOLVED = "resolved"


class UnansweredQuestionCreate(BaseModel):
    question: str
    user_id: Optional[str] = None
    chat_id: Optional[str] = None
    reason: str = "Low relevance score / Information not found in knowledge base"


class UnansweredQuestionUpdate(BaseModel):
    status: str = Field(..., pattern="^(open|reviewed|resolved)$")


class UnansweredQuestionInDB(BaseModel):
    id: str = Field(alias="_id")
    question: str
    user_id: Optional[str] = None
    chat_id: Optional[str] = None
    reason: str
    created_at: datetime
    status: str = QuestionStatus.OPEN

    class Config:
        populate_by_name = True


class UnansweredQuestionResponse(BaseModel):
    id: str
    question: str
    user_id: Optional[str] = None
    chat_id: Optional[str] = None
    reason: str
    created_at: datetime
    status: str

    class Config:
        populate_by_name = True
