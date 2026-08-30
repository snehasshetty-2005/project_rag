import logging
from typing import List
import numpy as np
from app.config import settings

logger = logging.getLogger("campusconnect.embeddings")


class EmbeddingService:
    def __init__(self):
        self.model_name = settings.EMBEDDING_MODEL_NAME
        self._model = None

    @property
    def model(self):
        if self._model is None:
            try:
                from sentence_transformers import SentenceTransformer
                logger.info(f"Loading SentenceTransformer model '{self.model_name}'...")
                self._model = SentenceTransformer(self.model_name)
                logger.info("SentenceTransformer model loaded successfully.")
            except Exception as e:
                logger.warning(f"Could not load SentenceTransformer '{self.model_name}': {e}. Using deterministic fallback embeddings.")
                self._model = "fallback"
        return self._model

    def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        if not texts:
            return []

        if self.model != "fallback":
            try:
                embeddings = self.model.encode(texts, convert_to_numpy=True, normalize_embeddings=True)
                return embeddings.tolist()
            except Exception as e:
                logger.error(f"Error generating embeddings with SentenceTransformer: {e}")

        # Fallback deterministic vector generator for lightweight/offline environments
        return [self._fallback_embedding(text) for text in texts]

    def generate_query_embedding(self, query: str) -> List[float]:
        return self.generate_embeddings([query])[0]

    def _fallback_embedding(self, text: str, dim: int = 384) -> List[float]:
        """Deterministic 384-dimensional normalized pseudo-embedding based on character n-grams and hashing"""
        vec = np.zeros(dim, dtype=np.float32)
        words = text.lower().split()
        for i, word in enumerate(words):
            h = hash(word) % dim
            vec[h] += 1.0 / (i + 1)**0.5
            for ch_i, ch in enumerate(word):
                ch_h = (hash(ch) * 31 + ch_i) % dim
                vec[ch_h] += 0.1

        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec.tolist()


embedding_service = EmbeddingService()
