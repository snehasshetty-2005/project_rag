import logging
from typing import List, Dict, Any, Optional
import httpx
from app.config import settings

logger = logging.getLogger("campusconnect.llm")

SYSTEM_PROMPT = """You are CampusConnect AI, an intelligent, helpful, and precise college information assistant.

Answer the user's question ONLY using the provided context from official college documents.

STRICT RULES:
1. Answer only from the retrieved context provided below.
2. Do not use outside knowledge for college-specific information, dates, rules, fees, or policies.
3. Do NOT make assumptions or invent any facts.
4. If the provided context does not contain enough information to answer the question accurately, respond clearly with:
   "I could not find relevant information about this in the available college documents."
5. Keep your answers concise, well-structured, professional, and student-friendly. Use bullet points where appropriate.
6. Clearly refer to the official document names and page numbers when stating policies or facts.
"""


class LLMService:
    def __init__(self):
        self.api_key = settings.LLM_API_KEY
        self.base_url = settings.LLM_BASE_URL.rstrip('/')
        self.model = settings.LLM_MODEL

    async def generate_answer(self, question: str, context_chunks: List[Dict[str, Any]]) -> str:
        """
        Sends the question and context chunks to the configured LLM API.
        If no API key is provided, uses structured context extraction.
        """
        if not context_chunks:
            return "I could not find relevant information about this in the available college documents."

        # Format context
        formatted_context = ""
        for i, chunk in enumerate(context_chunks, 1):
            meta = chunk.get("metadata", {})
            doc_name = meta.get("document_name", "College Document")
            page_num = meta.get("page_number", "N/A")
            dept = meta.get("department", "General")
            text = chunk.get("document", "").strip()
            formatted_context += f"--- Source {i}: {doc_name} (Page {page_num}, Dept: {dept}) ---\n{text}\n\n"

        user_prompt = f"Context from Official College Documents:\n\n{formatted_context}\n\nStudent Question: {question}\n\nAnswer:"

        # If API key is configured, call OpenAI-compatible endpoint
        if self.api_key and self.api_key.strip() and self.api_key != "your_llm_api_key_here":
            try:
                headers = {
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
                payload = {
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.2,
                    "max_tokens": 800
                }
                
                url = f"{self.base_url}/chat/completions"
                async with httpx.AsyncClient(timeout=30.0) as client:
                    response = await client.post(url, headers=headers, json=payload)
                    if response.status_code == 200:
                        data = response.json()
                        answer = data["choices"][0]["message"]["content"].strip()
                        return answer
                    else:
                        logger.error(f"LLM API returned error {response.status_code}: {response.text}")
            except Exception as e:
                logger.error(f"Error communicating with LLM API: {e}")

        # Fallback intelligent local context synthesizer when LLM API is offline or not configured
        return self._local_synthesizer(question, context_chunks)

    def _local_synthesizer(self, question: str, context_chunks: List[Dict[str, Any]]) -> str:
        """
        Synthesizes an answer directly from the highest-ranked context chunks
        without requiring an external API key.
        """
        top_chunk = context_chunks[0]
        meta = top_chunk.get("metadata", {})
        doc_name = meta.get("document_name", "College Handbook")
        page = meta.get("page_number", 1)
        dept = meta.get("department", "General")
        
        chunk_texts = [c.get("document", "") for c in context_chunks[:3]]
        combined_text = "\n\n".join(chunk_texts)

        return (
            f"Based on the official **{doc_name}** (Page {page}, Department: {dept}):\n\n"
            f"{combined_text}\n\n"
            f"*Please refer to the source cards below for detailed sections and official page references.*"
        )


llm_service = LLMService()
