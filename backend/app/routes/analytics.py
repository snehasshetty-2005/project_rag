from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from app.models.user import UserResponse
from app.models.unanswered_question import UnansweredQuestionUpdate
from app.services.analytics_service import analytics_service
from app.utils.security import get_current_admin

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/overview")
async def get_analytics_overview(
    current_admin: UserResponse = Depends(get_current_admin)
):
    overview = await analytics_service.get_overview()
    return {
        "success": True,
        "message": "Analytics overview retrieved",
        "data": overview
    }


@router.get("/popular-questions")
async def get_popular_questions(
    limit: int = Query(10, ge=1, le=50),
    current_admin: UserResponse = Depends(get_current_admin)
):
    popular = await analytics_service.get_popular_questions(limit=limit)
    return {
        "success": True,
        "message": "Popular questions retrieved",
        "data": popular
    }


@router.get("/unanswered-questions")
async def get_unanswered_questions(
    status: Optional[str] = Query(None),
    limit: int = Query(50, ge=1, le=100),
    current_admin: UserResponse = Depends(get_current_admin)
):
    unanswered = await analytics_service.get_unanswered_questions(status=status, limit=limit)
    return {
        "success": True,
        "message": "Unanswered questions retrieved",
        "data": unanswered
    }


@router.patch("/unanswered-questions/{question_id}")
async def update_unanswered_question_status(
    question_id: str,
    payload: UnansweredQuestionUpdate,
    current_admin: UserResponse = Depends(get_current_admin)
):
    success = await analytics_service.update_unanswered_status(question_id, payload.status)
    if not success:
        raise HTTPException(status_code=404, detail="Question not found or update failed")

    return {
        "success": True,
        "message": f"Question status updated to {payload.status}",
        "data": {"id": question_id, "status": payload.status}
    }


@router.get("/feedback")
async def get_feedback_analytics(
    limit: int = Query(50, ge=1, le=100),
    current_admin: UserResponse = Depends(get_current_admin)
):
    feedback_items = await analytics_service.get_feedback_list(limit=limit)
    return {
        "success": True,
        "message": "Feedback data retrieved",
        "data": feedback_items
    }


@router.get("/knowledge-gaps")
async def get_knowledge_gaps(
    current_admin: UserResponse = Depends(get_current_admin)
):
    gaps = await analytics_service.get_knowledge_gaps()
    return {
        "success": True,
        "message": "Knowledge gap analysis retrieved",
        "data": gaps
    }
