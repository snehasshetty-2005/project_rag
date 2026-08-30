import logging
from datetime import datetime
from typing import Dict, Any, List
from bson import ObjectId
from app.database.mongodb import db
from app.models.message import MessageRole

logger = logging.getLogger("campusconnect.analytics")


class AnalyticsService:
    async def get_overview(self) -> Dict[str, Any]:
        users_col = db.users_col()
        docs_col = db.documents_col()
        messages_col = db.messages_col()
        unanswered_col = db.unanswered_questions_col()
        feedback_col = db.feedback_col()

        total_users = await users_col.count_documents({}) if users_col is not None else 0
        total_docs = await docs_col.count_documents({}) if docs_col is not None else 0
        processed_docs = await docs_col.count_documents({"status": "processed"}) if docs_col is not None else 0
        total_questions = await messages_col.count_documents({"role": MessageRole.USER}) if messages_col is not None else 0
        unanswered_count = await unanswered_col.count_documents({"status": "open"}) if unanswered_col is not None else 0

        helpful_count = await feedback_col.count_documents({"rating": "helpful"}) if feedback_col is not None else 0
        not_helpful_count = await feedback_col.count_documents({"rating": "not_helpful"}) if feedback_col is not None else 0
        total_feedback = helpful_count + not_helpful_count
        helpful_percentage = round((helpful_count / total_feedback) * 100, 1) if total_feedback > 0 else 100.0

        return {
            "total_users": total_users,
            "total_documents": total_docs,
            "processed_documents": processed_docs,
            "total_questions": total_questions,
            "unanswered_questions": unanswered_count,
            "helpful_feedback_count": helpful_count,
            "not_helpful_feedback_count": not_helpful_count,
            "helpful_percentage": helpful_percentage
        }

    async def get_popular_questions(self, limit: int = 10) -> List[Dict[str, Any]]:
        messages_col = db.messages_col()
        if messages_col is None:
            return []

        # Aggregate user messages
        pipeline = [
            {"$match": {"role": MessageRole.USER}},
            {"$group": {"_id": {"$toLower": "$content"}, "count": {"$sum": 1}, "original_question": {"$first": "$content"}, "last_asked": {"$max": "$created_at"}}},
            {"$sort": {"count": -1}},
            {"$limit": limit}
        ]
        results = await messages_col.aggregate(pipeline).to_list(length=limit)
        return [
            {
                "question": r.get("original_question", r["_id"]),
                "count": r["count"],
                "last_asked": r.get("last_asked", datetime.utcnow()).isoformat() if isinstance(r.get("last_asked"), datetime) else str(r.get("last_asked"))
            }
            for r in results
        ]

    async def get_unanswered_questions(self, status: str = None, limit: int = 50) -> List[Dict[str, Any]]:
        unanswered_col = db.unanswered_questions_col()
        if unanswered_col is None:
            return []

        query = {}
        if status:
            query["status"] = status

        cursor = unanswered_col.find(query).sort("created_at", -1).limit(limit)
        items = await cursor.to_list(length=limit)
        return [
            {
                "id": str(item["_id"]),
                "question": item.get("question", ""),
                "reason": item.get("reason", ""),
                "status": item.get("status", "open"),
                "created_at": item.get("created_at", datetime.utcnow()).isoformat() if isinstance(item.get("created_at"), datetime) else str(item.get("created_at")),
                "user_id": str(item.get("user_id", "")),
                "chat_id": str(item.get("chat_id", ""))
            }
            for item in items
        ]

    async def update_unanswered_status(self, question_id: str, new_status: str) -> bool:
        unanswered_col = db.unanswered_questions_col()
        if unanswered_col is None:
            return False

        try:
            res = await unanswered_col.update_one(
                {"_id": ObjectId(question_id)},
                {"$set": {"status": new_status, "updated_at": datetime.utcnow()}}
            )
            return res.modified_count > 0
        except Exception:
            return False

    async def get_feedback_list(self, limit: int = 50) -> List[Dict[str, Any]]:
        feedback_col = db.feedback_col()
        if feedback_col is None:
            return []

        cursor = feedback_col.find({}).sort("created_at", -1).limit(limit)
        items = await cursor.to_list(length=limit)
        return [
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

    async def get_knowledge_gaps(self) -> List[Dict[str, Any]]:
        """
        Groups unanswered questions into topical knowledge gap categories
        (e.g., Transport, Sports, Hostel, Fees, Scholarships, Placements, Wifi/IT, Library)
        """
        unanswered_col = db.unanswered_questions_col()
        if unanswered_col is None:
            return []

        all_unanswered = await unanswered_col.find({}).to_list(length=200)

        # Keyword mapping for knowledge gap clusters
        categories = {
            "Hostel & Accommodation": ["hostel", "room", "mess", "food", "warden", "curfew", "laundry"],
            "Transportation & Parking": ["bus", "transport", "parking", "shuttle", "commute", "vehicle"],
            "Sports & Recreation": ["sports", "gym", "ground", "fitness", "games", "court", "swimming"],
            "Scholarships & Financial Aid": ["scholarship", "financial aid", "fee waiver", "stipend", "concession"],
            "Placements & Internships": ["placement", "internship", "package", "recruiter", "interview", "salary"],
            "Admissions & Eligibility": ["admission", "cutoff", "entrance", "eligibility", "seat", "counseling"],
            "Campus IT & Facilities": ["wifi", "internet", "portal", "id card", "library", "labs", "printing"],
            "General Inquiries": []
        }

        gap_counts = {cat: 0 for cat in categories}
        sample_questions = {cat: [] for cat in categories}

        for item in all_unanswered:
            q_text = item.get("question", "").lower()
            matched = False
            for cat, keywords in categories.items():
                if cat == "General Inquiries":
                    continue
                if any(kw in q_text for kw in keywords):
                    gap_counts[cat] += 1
                    if len(sample_questions[cat]) < 3:
                        sample_questions[cat].append(item.get("question", ""))
                    matched = True
                    break
            if not matched:
                gap_counts["General Inquiries"] += 1
                if len(sample_questions["General Inquiries"]) < 3:
                    sample_questions["General Inquiries"].append(item.get("question", ""))

        result = [
            {
                "topic": cat,
                "unanswered_count": count,
                "sample_questions": sample_questions[cat],
                "recommended_action": f"Upload official policy document regarding {cat}"
            }
            for cat, count in gap_counts.items()
            if count > 0
        ]
        result.sort(key=lambda x: x["unanswered_count"], reverse=True)
        return result


analytics_service = AnalyticsService()
