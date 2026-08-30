from datetime import datetime
from typing import Optional
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, status
from app.database.mongodb import db
from app.models.user import UserResponse
from app.models.message import MessageCreate, MessageResponse, SourceCitation
from app.models.chat import ChatCreate, ChatResponse
from app.services.rag_service import rag_service
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/chat", tags=["Chat & RAG"])


@router.post("")
async def ask_question(
    payload: MessageCreate,
    current_user: UserResponse = Depends(get_current_user)
):
    if not payload.question or not payload.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    result = await rag_service.answer_question(
        question=payload.question.strip(),
        user_id=current_user.id,
        chat_id=payload.chat_id,
        department_filter=payload.department_filter
    )

    return {
        "success": True,
        "message": "Answer generated successfully",
        "data": result
    }


@router.post("/new")
async def create_new_chat(
    payload: Optional[ChatCreate] = None,
    current_user: UserResponse = Depends(get_current_user)
):
    chats_col = db.chats_col()
    if chats_col is None:
        raise HTTPException(status_code=500, detail="Database not available")

    title = payload.title if payload and payload.title else "New Conversation"
    new_chat = {
        "user_id": current_user.id,
        "title": title,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }

    res = await chats_col.insert_one(new_chat)
    chat_id = str(res.inserted_id)

    return {
        "success": True,
        "message": "New chat session created",
        "data": {
            "id": chat_id,
            "user_id": current_user.id,
            "title": title,
            "created_at": new_chat["created_at"].isoformat(),
            "updated_at": new_chat["updated_at"].isoformat()
        }
    }


@router.get("")
async def get_user_chats(current_user: UserResponse = Depends(get_current_user)):
    chats_col = db.chats_col()
    if chats_col is None:
        return {"success": True, "message": "Chats retrieved", "data": []}

    cursor = chats_col.find({"user_id": current_user.id}).sort("updated_at", -1)
    chats = await cursor.to_list(length=100)

    chat_list = [
        {
            "id": str(c["_id"]),
            "user_id": c.get("user_id", current_user.id),
            "title": c.get("title", "Conversation"),
            "created_at": c.get("created_at", datetime.utcnow()).isoformat() if isinstance(c.get("created_at"), datetime) else str(c.get("created_at")),
            "updated_at": c.get("updated_at", datetime.utcnow()).isoformat() if isinstance(c.get("updated_at"), datetime) else str(c.get("updated_at"))
        }
        for c in chats
    ]

    return {
        "success": True,
        "message": "User chats retrieved",
        "data": chat_list
    }


@router.get("/{chat_id}")
async def get_chat_messages(
    chat_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    messages_col = db.messages_col()
    chats_col = db.chats_col()
    if messages_col is None:
        return {"success": True, "message": "Messages retrieved", "data": []}

    # Verify chat ownership
    try:
        chat = await chats_col.find_one({"_id": ObjectId(chat_id), "user_id": current_user.id})
    except Exception:
        chat = await chats_col.find_one({"_id": chat_id, "user_id": current_user.id})

    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found or access denied.")

    cursor = messages_col.find({"chat_id": chat_id}).sort("created_at", 1)
    messages = await cursor.to_list(length=200)

    msg_list = [
        {
            "id": str(m["_id"]),
            "chat_id": m.get("chat_id", chat_id),
            "user_id": m.get("user_id", current_user.id),
            "role": m.get("role", "user"),
            "content": m.get("content", ""),
            "sources": m.get("sources", []),
            "confidence": m.get("confidence"),
            "created_at": m.get("created_at", datetime.utcnow()).isoformat() if isinstance(m.get("created_at"), datetime) else str(m.get("created_at"))
        }
        for m in messages
    ]

    return {
        "success": True,
        "message": "Chat messages retrieved",
        "data": {
            "chat": {
                "id": str(chat["_id"]),
                "title": chat.get("title", "Conversation"),
                "created_at": chat.get("created_at", datetime.utcnow()).isoformat() if isinstance(chat.get("created_at"), datetime) else str(chat.get("created_at")),
                "updated_at": chat.get("updated_at", datetime.utcnow()).isoformat() if isinstance(chat.get("updated_at"), datetime) else str(chat.get("updated_at"))
            },
            "messages": msg_list
        }
    }


@router.delete("/{chat_id}")
async def delete_chat(
    chat_id: str,
    current_user: UserResponse = Depends(get_current_user)
):
    chats_col = db.chats_col()
    messages_col = db.messages_col()
    if chats_col is None:
        raise HTTPException(status_code=500, detail="Database not available")

    try:
        res = await chats_col.delete_one({"_id": ObjectId(chat_id), "user_id": current_user.id})
    except Exception:
        res = await chats_col.delete_one({"_id": chat_id, "user_id": current_user.id})

    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Chat not found")

    if messages_col is not None:
        await messages_col.delete_many({"chat_id": chat_id})

    return {
        "success": True,
        "message": "Chat deleted successfully",
        "data": {"deleted_id": chat_id}
    }
