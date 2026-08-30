from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class ChatBase(BaseModel):
    title: str = Field(default="New Conversation")


class ChatCreate(BaseModel):
    title: Optional[str] = "New Conversation"


class ChatInDB(ChatBase):
    id: str = Field(alias="_id")
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True


class ChatResponse(ChatBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
