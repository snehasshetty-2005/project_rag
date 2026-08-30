import os
import shutil
import logging
from datetime import datetime
from typing import List, Optional, Dict, Any
from bson import ObjectId
from fastapi import UploadFile, HTTPException

from app.config import settings
from app.database.mongodb import db
from app.database.vector_db import vector_db
from app.models.document import DocumentStatus, DocumentResponse
from app.utils.pdf_processor import PDFProcessor
from app.utils.text_chunker import TextChunker
from app.services.embedding_service import embedding_service

logger = logging.getLogger("campusconnect.document_service")


class DocumentService:
    def __init__(self):
        self.chunker = TextChunker()

    async def upload_and_process_pdf(
        self,
        file: UploadFile,
        title: str,
        department: str,
        category: str,
        uploaded_by_user_id: str
    ) -> Dict[str, Any]:
        # Validate filename & extension
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF documents are supported.")

        docs_col = db.documents_col()
        if docs_col is None:
            raise HTTPException(status_code=500, detail="Database connection unavailable.")

        # Ensure upload dir exists
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        timestamp = int(datetime.utcnow().timestamp())
        safe_filename = f"{timestamp}_{file.filename.replace(' ', '_')}"
        file_path = os.path.join(settings.UPLOAD_DIR, safe_filename)

        # Save file to disk
        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        except Exception as e:
            logger.error(f"Failed to save uploaded file: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

        # Step 2: Insert initial metadata record in MongoDB (Status: processing)
        doc_record = {
            "title": title or file.filename,
            "filename": file.filename,
            "department": department or "General",
            "category": category or "General",
            "uploaded_by": uploaded_by_user_id,
            "uploaded_at": datetime.utcnow(),
            "total_pages": 0,
            "total_chunks": 0,
            "status": DocumentStatus.PROCESSING,
            "file_path": file_path,
            "error_message": None
        }
        
        insert_result = await docs_col.insert_one(doc_record)
        doc_id = str(insert_result.inserted_id)

        # Execute processing pipeline
        try:
            total_pages, total_chunks = await self.process_pdf_pipeline(
                doc_id=doc_id,
                file_path=file_path,
                doc_name=title or file.filename,
                department=department or "General",
                category=category or "General"
            )

            # Step 9: Update MongoDB record to processed
            await docs_col.update_one(
                {"_id": ObjectId(doc_id)},
                {
                    "$set": {
                        "status": DocumentStatus.PROCESSED,
                        "total_pages": total_pages,
                        "total_chunks": total_chunks,
                        "error_message": None
                    }
                }
            )

            doc_record["_id"] = doc_id
            doc_record["status"] = DocumentStatus.PROCESSED
            doc_record["total_pages"] = total_pages
            doc_record["total_chunks"] = total_chunks
            return doc_record

        except Exception as proc_err:
            logger.error(f"Document processing failed for {doc_id}: {proc_err}")
            # Step 10: Mark as failed
            await docs_col.update_one(
                {"_id": ObjectId(doc_id)},
                {
                    "$set": {
                        "status": DocumentStatus.FAILED,
                        "error_message": str(proc_err)
                    }
                }
            )
            doc_record["_id"] = doc_id
            doc_record["status"] = DocumentStatus.FAILED
            doc_record["error_message"] = str(proc_err)
            return doc_record

    async def process_pdf_pipeline(
        self,
        doc_id: str,
        file_path: str,
        doc_name: str,
        department: str,
        category: str
    ) -> (int, int):
        """
        Extract -> Clean -> Chunk -> Embed -> Store in ChromaDB
        """
        # Step 3 & 4: Extract text page-by-page and clean
        pages = PDFProcessor.extract_text_by_pages(file_path)
        if not pages:
            raise ValueError("No extractable text found in PDF.")

        total_pages = max(p["page_number"] for p in pages)

        # Step 5: Chunk document pages
        chunks = self.chunker.chunk_document_pages(
            pages_content=pages,
            doc_id=doc_id,
            doc_name=doc_name,
            department=department,
            category=category
        )

        if not chunks:
            raise ValueError("Could not generate text chunks from the document.")

        # Step 6: Generate Embeddings
        chunk_texts = [c["document"] for c in chunks]
        embeddings = embedding_service.generate_embeddings(chunk_texts)

        # Step 7 & 8: Store in ChromaDB with metadata
        chunk_ids = [c["id"] for c in chunks]
        metadatas = [c["metadata"] for c in chunks]

        # Clean existing chunks in Chroma for this doc if reprocessing
        vector_db.delete_document_chunks(doc_id)
        
        # Add to vector db
        vector_db.add_chunks(
            ids=chunk_ids,
            embeddings=embeddings,
            documents=chunk_texts,
            metadatas=metadatas
        )

        return total_pages, len(chunks)

    async def reprocess_document(self, document_id: str) -> Dict[str, Any]:
        docs_col = db.documents_col()
        try:
            doc = await docs_col.find_one({"_id": ObjectId(document_id)})
        except Exception:
            doc = await docs_col.find_one({"_id": document_id})

        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")

        file_path = doc.get("file_path")
        if not file_path or not os.path.exists(file_path):
            raise HTTPException(status_code=400, detail="Document PDF file missing on server.")

        # Update status to processing
        await docs_col.update_one(
            {"_id": doc["_id"]},
            {"$set": {"status": DocumentStatus.PROCESSING, "error_message": None}}
        )

        try:
            total_pages, total_chunks = await self.process_pdf_pipeline(
                doc_id=str(doc["_id"]),
                file_path=file_path,
                doc_name=doc.get("title", doc.get("filename")),
                department=doc.get("department", "General"),
                category=doc.get("category", "General")
            )
            await docs_col.update_one(
                {"_id": doc["_id"]},
                {
                    "$set": {
                        "status": DocumentStatus.PROCESSED,
                        "total_pages": total_pages,
                        "total_chunks": total_chunks,
                        "error_message": None
                    }
                }
            )
            doc["status"] = DocumentStatus.PROCESSED
            doc["total_pages"] = total_pages
            doc["total_chunks"] = total_chunks
            return doc
        except Exception as e:
            await docs_col.update_one(
                {"_id": doc["_id"]},
                {"$set": {"status": DocumentStatus.FAILED, "error_message": str(e)}}
            )
            raise HTTPException(status_code=500, detail=f"Reprocessing failed: {str(e)}")

    async def delete_document(self, document_id: str) -> bool:
        docs_col = db.documents_col()
        try:
            doc = await docs_col.find_one({"_id": ObjectId(document_id)})
        except Exception:
            doc = await docs_col.find_one({"_id": document_id})

        if not doc:
            raise HTTPException(status_code=404, detail="Document not found")

        # 1. Delete chunks from ChromaDB
        vector_db.delete_document_chunks(str(doc["_id"]))

        # 2. Delete file from storage
        file_path = doc.get("file_path")
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as e:
                logger.warning(f"Failed to remove file {file_path}: {e}")

        # 3. Delete document record from MongoDB
        await docs_col.delete_one({"_id": doc["_id"]})
        return True


document_service = DocumentService()
