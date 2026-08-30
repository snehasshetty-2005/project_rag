from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field


class MessageRole:
    USER = "user"
    ASSISTANT = "assistant"


class SourceCitation(BaseModel):
    document_id: str
    document_name: str
    page_number: int
    department: str
    category: Optional[str] = "General"
    snippet: Optional[str] = None


class MessageBase(BaseModel):
    content: str
    role: str = MessageRole.USER


class MessageCreate(BaseModel):
    chat_id: Optional[str] = None
    question: str = Field(..., min_length=1, max_length=2000)
    department_filter: Optional[str] = None


class MessageInDB(BaseModel):
    id: str = Field(alias="_id")
    chat_id: str
    user_id: str
    role: str
    content: str
    sources: List[Dict[str, Any]] = []
    confidence: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


class MessageResponse(BaseModel):
    id: str
    chat_id: str
    user_id: str
    role: str
    content: str
    sources: List[SourceCitation] = []
    confidence: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


class ChatAnswerResponse(BaseModel):
    answer: str
    confidence: str
    sources: List[SourceCitation]
    chat_id: str
    message_id: str
