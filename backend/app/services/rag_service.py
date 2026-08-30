import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
from bson import ObjectId

from app.config import settings
from app.database.mongodb import db
from app.database.vector_db import vector_db
from app.models.message import MessageRole, SourceCitation
from app.models.unanswered_question import QuestionStatus
from app.services.embedding_service import embedding_service
from app.services.llm_service import llm_service

logger = logging.getLogger("campusconnect.rag")

UNKNOWN_RESPONSE_TEXT = "I could not find relevant information about this in the available college documents."


class RAGService:
    @staticmethod
    def calculate_relevance_and_confidence(distances: List[float]) -> (float, str):
        """
        Calculates similarity score (0.0 to 1.0) and confidence tier (high, medium, low).
        ChromaDB distances for normalized embeddings typically use squared L2 or cosine distance.
        """
        if not distances:
            return 0.0, "low"

        best_distance = distances[0]
        # Convert distance to similarity score
        # For L2 distance between unit vectors: dist in [0, 2], sim = max(0.0, 1.0 - (best_distance / 2.0))
        # Or cosine distance: sim = max(0.0, 1.0 - best_distance)
        similarity = max(0.0, min(1.0, 1.0 - (best_distance / 2.0 if best_distance <= 2.0 else best_distance / 10.0)))

        if similarity >= settings.CONFIDENCE_THRESHOLD_HIGH:
            confidence = "high"
        elif similarity >= settings.CONFIDENCE_THRESHOLD_LOW:
            confidence = "medium"
        else:
            confidence = "low"

        return similarity, confidence

    async def answer_question(
        self,
        question: str,
        user_id: str,
        chat_id: Optional[str] = None,
        department_filter: Optional[str] = None
    ) -> Dict[str, Any]:
        chats_col = db.chats_col()
        messages_col = db.messages_col()
        unanswered_col = db.unanswered_questions_col()

        # Step 1: Ensure Chat Session exists
        if not chat_id:
            chat_title = question[:40] + ("..." if len(question) > 40 else "")
            new_chat = {
                "user_id": user_id,
                "title": chat_title,
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
            if chats_col is not None:
                chat_res = await chats_col.insert_one(new_chat)
                chat_id = str(chat_res.inserted_id)
            else:
                chat_id = str(ObjectId())
        else:
            if chats_col is not None:
                try:
                    await chats_col.update_one(
                        {"_id": ObjectId(chat_id)},
                        {"$set": {"updated_at": datetime.utcnow()}}
                    )
                except Exception:
                    pass

        # Step 2: Save User Message in MongoDB
        user_msg = {
            "chat_id": chat_id,
            "user_id": user_id,
            "role": MessageRole.USER,
            "content": question,
            "sources": [],
            "confidence": None,
            "created_at": datetime.utcnow()
        }
        if messages_col is not None:
            await messages_col.insert_one(user_msg)

        # Step 3: Embed Question
        query_embedding = embedding_service.generate_query_embedding(question)

        # Step 4: Vector Search in ChromaDB
        search_results = vector_db.query(
            query_embedding=query_embedding,
            top_k=settings.RAG_TOP_K,
            department_filter=department_filter
        )

        doc_chunks = []
        retrieved_sources = []
        distances = []

        if search_results and "documents" in search_results and search_results["documents"] and search_results["documents"][0]:
            docs = search_results["documents"][0]
            metas = search_results["metadatas"][0] if "metadatas" in search_results else []
            dists = search_results["distances"][0] if "distances" in search_results else []
            distances = dists

            seen_sources = set()
            for idx, text in enumerate(docs):
                meta = metas[idx] if idx < len(metas) else {}
                doc_chunks.append({
                    "document": text,
                    "metadata": meta,
                    "distance": dists[idx] if idx < len(dists) else 1.0
                })

                # Deduplicate sources for presentation
                source_key = (meta.get("document_id", ""), meta.get("page_number", 0))
                if source_key not in seen_sources:
                    seen_sources.add(source_key)
                    retrieved_sources.append({
                        "document_id": meta.get("document_id", ""),
                        "document_name": meta.get("document_name", "Official Document"),
                        "page_number": int(meta.get("page_number", 1)),
                        "department": meta.get("department", "General"),
                        "category": meta.get("category", "General"),
                        "snippet": text[:200] + ("..." if len(text) > 200 else "")
                    })

        # Step 5: Check Relevance & Confidence
        similarity, confidence = self.calculate_relevance_and_confidence(distances)

        # Step 6: Branching based on relevance
        if not doc_chunks or confidence == "low":
            final_answer = UNKNOWN_RESPONSE_TEXT
            final_sources = []
            confidence = "low"

            # Store in Unanswered Questions collection
            if unanswered_col is not None:
                await unanswered_col.insert_one({
                    "question": question,
                    "user_id": user_id,
                    "chat_id": chat_id,
                    "reason": f"Information not found in documents (similarity score: {similarity:.2f})",
                    "created_at": datetime.utcnow(),
                    "status": QuestionStatus.OPEN
                })
        else:
            # Step 7: Send retrieved context to LLM
            final_answer = await llm_service.generate_answer(
                question=question,
                context_chunks=doc_chunks
            )
            # Double check if LLM responded with unknown message
            if UNKNOWN_RESPONSE_TEXT in final_answer or "not available in the current college knowledge base" in final_answer.lower():
                final_sources = []
                confidence = "low"
                if unanswered_col is not None:
                    await unanswered_col.insert_one({
                        "question": question,
                        "user_id": user_id,
                        "chat_id": chat_id,
                        "reason": "LLM reported insufficient context in documents",
                        "created_at": datetime.utcnow(),
                        "status": QuestionStatus.OPEN
                    })
            else:
                final_sources = retrieved_sources

        # Step 8: Save Assistant Message in MongoDB
        assistant_msg = {
            "chat_id": chat_id,
            "user_id": user_id,
            "role": MessageRole.ASSISTANT,
            "content": final_answer,
            "sources": final_sources,
            "confidence": confidence,
            "created_at": datetime.utcnow()
        }
        msg_id = str(ObjectId())
        if messages_col is not None:
            insert_res = await messages_col.insert_one(assistant_msg)
            msg_id = str(insert_res.inserted_id)

        return {
            "answer": final_answer,
            "confidence": confidence,
            "sources": final_sources,
            "chat_id": chat_id,
            "message_id": msg_id
        }


rag_service = RAGService()
