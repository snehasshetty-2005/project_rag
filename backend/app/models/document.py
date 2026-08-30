from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class DocumentStatus:
    PROCESSING = "processing"
    PROCESSED = "processed"
    FAILED = "failed"


class DocumentBase(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    filename: str
    department: str = Field(default="General")
    category: str = Field(default="General")


class DocumentCreate(DocumentBase):
    pass


class DocumentInDB(DocumentBase):
    id: str = Field(alias="_id")
    uploaded_by: str
    uploaded_at: datetime
    total_pages: int = 0
    total_chunks: int = 0
    status: str = DocumentStatus.PROCESSING
    file_path: str = ""
    error_message: Optional[str] = None

    class Config:
        populate_by_name = True


class DocumentResponse(DocumentBase):
    id: str
    uploaded_by: str
    uploaded_at: datetime
    total_pages: int = 0
    total_chunks: int = 0
    status: str
    file_path: str = ""
    error_message: Optional[str] = None

    class Config:
        populate_by_name = True


class DocumentChunkMetadata(BaseModel):
    document_id: str
    document_name: str
    page_number: int
    department: str
    category: str
