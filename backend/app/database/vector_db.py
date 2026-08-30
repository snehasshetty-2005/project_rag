import logging
import os
from typing import List, Dict, Any, Optional
import chromadb
from chromadb.config import Settings as ChromaSettings
from app.config import settings

logger = logging.getLogger("campusconnect.vectordb")


class VectorDB:
    def __init__(self):
        self.persist_directory = settings.CHROMA_PERSIST_DIRECTORY
        os.makedirs(self.persist_directory, exist_ok=True)
        self.client = chromadb.PersistentClient(
            path=self.persist_directory,
            settings=ChromaSettings(anonymized_telemetry=False)
        )
        self.collection_name = "college_documents"
        self.collection = self.client.get_or_create_collection(
            name=self.collection_name,
            metadata={"description": "Official college documents for CampusConnect AI RAG"}
        )
        logger.info(f"Initialized ChromaDB collection '{self.collection_name}' with {self.collection.count()} chunks.")

    def add_chunks(
        self,
        ids: List[str],
        embeddings: List[List[float]],
        documents: List[str],
        metadatas: List[Dict[str, Any]]
    ):
        """Add text chunks, their embeddings, and metadata to ChromaDB"""
        if not ids:
            return
        self.collection.upsert(
            ids=ids,
            embeddings=embeddings,
            documents=documents,
            metadatas=metadatas
        )
        logger.info(f"Upserted {len(ids)} chunks to ChromaDB.")

    def query(
        self,
        query_embedding: List[float],
        top_k: int = 5,
        department_filter: Optional[str] = None
    ) -> Dict[str, Any]:
        """Query ChromaDB with query embedding, optional department filter"""
        where_clause = None
        if department_filter and department_filter.strip() and department_filter.lower() != "all":
            where_clause = {"department": department_filter.strip()}

        count = self.collection.count()
        if count == 0:
            return {"ids": [[]], "documents": [[]], "metadatas": [[]], "distances": [[]]}

        actual_k = min(top_k, count)
        
        kwargs = {
            "query_embeddings": [query_embedding],
            "n_results": actual_k,
            "include": ["documents", "metadatas", "distances"]
        }
        if where_clause:
            kwargs["where"] = where_clause

        results = self.collection.query(**kwargs)
        return results

    def delete_document_chunks(self, document_id: str):
        """Delete all chunks belonging to a document"""
        try:
            self.collection.delete(where={"document_id": document_id})
            logger.info(f"Deleted chunks for document_id '{document_id}' from ChromaDB.")
        except Exception as e:
            logger.warning(f"Error deleting chunks for document_id {document_id}: {e}")

    def get_total_chunks(self) -> int:
        return self.collection.count()


# Global instance
vector_db = VectorDB()
