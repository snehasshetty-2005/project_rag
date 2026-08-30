import os
import asyncio
import logging
from datetime import datetime
from bson import ObjectId
from fastapi import UploadFile

from app.config import settings
from app.database.mongodb import db
from app.database.vector_db import vector_db
from app.utils.security import get_password_hash
from app.models.user import UserRole
from app.models.unanswered_question import QuestionStatus
from app.services.document_service import document_service
from generate_sample_docs import (
    build_academic_handbook,
    build_hostel_rules,
    build_scholarships_guide,
    build_placement_handbook,
    DOCS_DIR
)

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("campusconnect.seed")


async def seed():
    logger.info("Starting CampusConnect AI Database & Vector DB Seeding...")
    await db.connect_db()

    users_col = db.users_col()
    docs_col = db.documents_col()
    unanswered_col = db.unanswered_questions_col()
    feedback_col = db.feedback_col()

    if users_col is None:
        logger.error("Could not connect to MongoDB. Make sure MongoDB is running.")
        return

    # 1. Create Default Admin User
    admin_email = "admin@campusconnect.edu"
    admin_user = await users_col.find_one({"email": admin_email})
    if not admin_user:
        admin_doc = {
            "name": "Campus Administrator",
            "email": admin_email,
            "password_hash": get_password_hash("Admin@12345"),
            "role": UserRole.ADMIN,
            "created_at": datetime.utcnow(),
            "last_login": datetime.utcnow()
        }
        res = await users_col.insert_one(admin_doc)
        admin_id = str(res.inserted_id)
        logger.info(f"Created Default Admin: {admin_email} (Password: Admin@12345)")
    else:
        admin_id = str(admin_user["_id"])
        logger.info(f"Admin already exists: {admin_email}")

    # 2. Create Demo Student User
    student_email = "student@campusconnect.edu"
    student_user = await users_col.find_one({"email": student_email})
    if not student_user:
        student_doc = {
            "name": "Alex Student",
            "email": student_email,
            "password_hash": get_password_hash("Student@12345"),
            "role": UserRole.STUDENT,
            "created_at": datetime.utcnow(),
            "last_login": datetime.utcnow()
        }
        res = await users_col.insert_one(student_doc)
        student_id = str(res.inserted_id)
        logger.info(f"Created Demo Student: {student_email} (Password: Student@12345)")
    else:
        student_id = str(student_user["_id"])
        logger.info(f"Student already exists: {student_email}")

    # 3. Generate sample PDFs
    os.makedirs(DOCS_DIR, exist_ok=True)
    build_academic_handbook()
    build_hostel_rules()
    build_scholarships_guide()
    build_placement_handbook()

    # 4. Ingest sample documents into DocumentService & ChromaDB
    sample_files = [
        {
            "filename": "Academic_Regulations_and_Calendar_2026.pdf",
            "title": "Academic Regulations & Calendar 2026",
            "department": "Academics",
            "category": "Academics"
        },
        {
            "filename": "Hostel_Rules_and_Campus_Facilities.pdf",
            "title": "Hostel Rules & Campus Facilities Manual",
            "department": "Hostel",
            "category": "Hostel"
        },
        {
            "filename": "Scholarships_and_Financial_Aid_Guide.pdf",
            "title": "Scholarships & Financial Aid Policy Guide",
            "department": "Administration",
            "category": "Scholarships"
        },
        {
            "filename": "Placement_and_Career_Cell_Handbook.pdf",
            "title": "Training & Placement Cell Handbook",
            "department": "Placement Cell",
            "category": "Placements"
        }
    ]

    for item in sample_files:
        existing_doc = await docs_col.find_one({"filename": item["filename"]})
        file_path = os.path.join(DOCS_DIR, item["filename"])
        if not existing_doc and os.path.exists(file_path):
            logger.info(f"Processing and indexing sample document '{item['title']}'...")
            with open(file_path, "rb") as f:
                upload_file = UploadFile(
                    filename=item["filename"],
                    file=f
                )
                try:
                    await document_service.upload_and_process_pdf(
                        file=upload_file,
                        title=item["title"],
                        department=item["department"],
                        category=item["category"],
                        uploaded_by_user_id=admin_id
                    )
                    logger.info(f"Successfully indexed '{item['title']}'")
                except Exception as e:
                    logger.error(f"Error processing {item['title']}: {e}")

    # 5. Seed sample unanswered questions to show knowledge gap analysis in admin dashboard
    sample_unanswered = [
        {
            "question": "What are the college bus routes and morning pickup timings from city center?",
            "reason": "Information not found in documents (similarity score: 0.28)",
            "status": QuestionStatus.OPEN
        },
        {
            "question": "Is there parking available for two-wheelers and day-scholar cars on campus?",
            "reason": "Information not found in documents (similarity score: 0.32)",
            "status": QuestionStatus.OPEN
        },
        {
            "question": "Does the campus have an Olympic-sized swimming pool open to students?",
            "reason": "Information not found in documents (similarity score: 0.35)",
            "status": QuestionStatus.OPEN
        },
        {
            "question": "What are the rules regarding keeping pets or therapy animals in the hostel?",
            "reason": "Information not found in documents (similarity score: 0.25)",
            "status": QuestionStatus.OPEN
        },
        {
            "question": "How can I connect my personal laptop to the campus high-speed eduroam Wi-Fi?",
            "reason": "Information not found in documents (similarity score: 0.39)",
            "status": QuestionStatus.REVIEWED
        }
    ]

    for q in sample_unanswered:
        existing_q = await unanswered_col.find_one({"question": q["question"]})
        if not existing_q:
            await unanswered_col.insert_one({
                "question": q["question"],
                "user_id": student_id,
                "chat_id": str(ObjectId()),
                "reason": q["reason"],
                "created_at": datetime.utcnow(),
                "status": q["status"]
            })
    logger.info("Sample unanswered questions seeded.")

    # 6. Seed sample feedback
    sample_feedbacks = [
        {"rating": "helpful", "comment": "Found library timings quickly!"},
        {"rating": "helpful", "comment": "Accurate page reference for placement eligibility."},
        {"rating": "not_helpful", "comment": "Bus timing details were missing in documents."}
    ]
    for fb in sample_feedbacks:
        await feedback_col.insert_one({
            "message_id": str(ObjectId()),
            "user_id": student_id,
            "rating": fb["rating"],
            "comment": fb["comment"],
            "created_at": datetime.utcnow()
        })
    logger.info("Sample feedback records seeded.")

    logger.info("Seeding completed successfully!")
    await db.close_db()


if __name__ == "__main__":
    asyncio.run(seed())
