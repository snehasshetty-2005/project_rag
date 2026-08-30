from datetime import datetime
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from app.database.mongodb import db
from app.models.user import UserResponse
from app.models.feedback import FeedbackCreate, FeedbackResponse
from app.utils.security import get_current_user, get_current_admin

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])


@router.post("")
async def submit_feedback(
    payload: FeedbackCreate,
    current_user: UserResponse = Depends(get_current_user)
):
    feedback_col = db.feedback_col()
    if feedback_col is None:
        raise HTTPException(status_code=500, detail="Database not available")

    # Prevent duplicate feedback from the same user on the same message
    existing = await feedback_col.find_one({
        "message_id": payload.message_id,
        "user_id": current_user.id
    })

    if existing:
        # Update existing feedback
        await feedback_col.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "rating": payload.rating,
                    "comment": payload.comment,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        return {
            "success": True,
            "message": "Feedback updated successfully",
            "data": {
                "id": str(existing["_id"]),
                "message_id": payload.message_id,
                "rating": payload.rating,
                "comment": payload.comment
            }
        }

    feedback_doc = {
        "message_id": payload.message_id,
        "user_id": current_user.id,
        "rating": payload.rating,
        "comment": payload.comment,
        "created_at": datetime.utcnow()
    }

    res = await feedback_col.insert_one(feedback_doc)

    return {
        "success": True,
        "message": "Thank you for your feedback!",
        "data": {
            "id": str(res.inserted_id),
            "message_id": payload.message_id,
            "rating": payload.rating,
            "comment": payload.comment,
            "created_at": feedback_doc["created_at"].isoformat()
        }
    }


@router.get("")
async def get_all_feedback(
    current_admin: UserResponse = Depends(get_current_admin)
):
    feedback_col = db.feedback_col()
    if feedback_col is None:
        return {"success": True, "message": "Feedback retrieved", "data": []}

    cursor = feedback_col.find({}).sort("created_at", -1).limit(100)
    items = await cursor.to_list(length=100)

    feedback_list = [
        {
            "id": str(item["_id"]),
            "message_id": str(item.get("message_id", "")),
            "user_id": str(item.get("user_id", "")),
            "rating": item.get("rating", "helpful"),
            "comment": item.get("comment", ""),
            "created_at": item.get("created_at", datetime.utcnow()).isoformat() if isinstance(item.get("created_at"), datetime) else str(item.get("created_at"))
        }
        for item in items
    ]

    return {
        "success": True,
        "message": "Feedback list retrieved",
        "data": feedback_list
    }
