from datetime import datetime
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from app.database.mongodb import db
from app.models.user import UserResponse
from app.services.document_service import document_service
from app.utils.security import get_current_user, get_current_admin

router = APIRouter(prefix="/api/documents", tags=["Documents"])


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...),
    department: str = Form("General"),
    category: str = Form("General"),
    current_admin: UserResponse = Depends(get_current_admin)
):
    result = await document_service.upload_and_process_pdf(
        file=file,
        title=title,
        department=department,
        category=category,
        uploaded_by_user_id=current_admin.id
    )

    return {
        "success": True,
        "message": f"Document '{title}' processed successfully with {result.get('total_chunks', 0)} chunks.",
        "data": {
            "id": str(result.get("_id")),
            "title": result.get("title"),
            "filename": result.get("filename"),
            "department": result.get("department"),
            "category": result.get("category"),
            "status": result.get("status"),
            "total_pages": result.get("total_pages"),
            "total_chunks": result.get("total_chunks"),
            "uploaded_at": result.get("uploaded_at").isoformat() if isinstance(result.get("uploaded_at"), datetime) else str(result.get("uploaded_at")),
            "error_message": result.get("error_message")
        }
    }


@router.get("")
async def list_documents(
    department: Optional[str] = None,
    category: Optional[str] = None,
    current_user: UserResponse = Depends(get_current_user)
):
    docs_col = db.documents_col()
    if docs_col is None:
        return {"success": True, "message": "Documents retrieved", "data": []}

    query = {}
    if department and department.lower() != "all":
        query["department"] = department
    if category and category.lower() != "all":
        query["category"] = category

    cursor = docs_col.find(query).sort("uploaded_at", -1)
    docs = await cursor.to_list(length=200)

    doc_list = [
        {
            "id": str(d["_id"]),
            "title": d.get("title", d.get("filename")),
            "filename": d.get("filename", ""),
            "department": d.get("department", "General"),
            "category": d.get("category", "General"),
            "status": d.get("status", "processed"),
            "total_pages": d.get("total_pages", 0),
            "total_chunks": d.get("total_chunks", 0),
            "uploaded_by": str(d.get("uploaded_by", "")),
            "uploaded_at": d.get("uploaded_at", datetime.utcnow()).isoformat() if isinstance(d.get("uploaded_at"), datetime) else str(d.get("uploaded_at")),
            "error_message": d.get("error_message")
        }
        for d in docs
    ]

    return {
        "success": True,
        "message": "Documents retrieved successfully",
        "data": doc_list
    }


@router.get("/{document_id}")
async def get_document(
    document_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    docs_col = db.documents_col()
    try:
        doc = await docs_col.find_one({"_id": ObjectId(document_id)})
    except Exception:
        doc = await docs_col.find_one({"_id": document_id})

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    return {
        "success": True,
        "message": "Document details retrieved",
        "data": {
            "id": str(doc["_id"]),
            "title": doc.get("title", doc.get("filename")),
            "filename": doc.get("filename", ""),
            "department": doc.get("department", "General"),
            "category": doc.get("category", "General"),
            "status": doc.get("status", "processed"),
            "total_pages": doc.get("total_pages", 0),
            "total_chunks": doc.get("total_chunks", 0),
            "uploaded_by": str(doc.get("uploaded_by", "")),
            "uploaded_at": doc.get("uploaded_at", datetime.utcnow()).isoformat() if isinstance(doc.get("uploaded_at"), datetime) else str(doc.get("uploaded_at")),
            "error_message": doc.get("error_message")
        }
    }


@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    current_admin: UserResponse = Depends(get_current_admin)
):
    success = await document_service.delete_document(document_id)
    return {
        "success": success,
        "message": "Document deleted successfully",
        "data": {"deleted_id": document_id}
    }


@router.post("/{document_id}/reprocess")
async def reprocess_document(
    document_id: str,
    current_admin: UserResponse = Depends(get_current_admin)
):
    result = await document_service.reprocess_document(document_id)
    return {
        "success": True,
        "message": "Document reprocessed successfully",
        "data": {
            "id": str(result.get("_id")),
            "title": result.get("title"),
            "status": result.get("status"),
            "total_pages": result.get("total_pages"),
            "total_chunks": result.get("total_chunks")
        }
    }
