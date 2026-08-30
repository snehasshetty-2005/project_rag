import logging
from typing import List, Dict, Any
from app.config import settings

logger = logging.getLogger("campusconnect.text_chunker")


class TextChunker:
    def __init__(self, chunk_size: int = None, chunk_overlap: int = None):
        self.chunk_size = chunk_size or settings.CHUNK_SIZE
        self.chunk_overlap = chunk_overlap or settings.CHUNK_OVERLAP

    def chunk_page_text(self, page_data: Dict[str, Any], doc_id: str, doc_name: str, department: str, category: str) -> List[Dict[str, Any]]:
        """
        Takes page data ({"page_number": int, "text": str}) and splits into overlapping chunks.
        """
        page_num = page_data["page_number"]
        text = page_data["text"]

        if not text:
            return []

        chunks = []
        start = 0
        text_length = len(text)
        chunk_idx = 0

        while start < text_length:
            end = start + self.chunk_size
            
            # If we are not at the end of the text, try to find a natural break point (paragraph, sentence, or word boundary)
            if end < text_length:
                # Look for sentence boundary within the last 100 characters of the window
                lookback_region = text[max(start, end - 100):end]
                break_point = -1
                for delim in ["\n\n", ". ", ".\n", "? ", "!\n", "! "]:
                    pos = lookback_region.rfind(delim)
                    if pos != -1:
                        break_point = max(start, end - 100) + pos + len(delim)
                        break

                if break_point != -1 and break_point > start:
                    chunk_text = text[start:break_point].strip()
                    next_start = max(start + 1, break_point - self.chunk_overlap)
                else:
                    # Look for whitespace boundary
                    space_pos = text.rfind(" ", max(start, end - 50), end)
                    if space_pos != -1 and space_pos > start:
                        chunk_text = text[start:space_pos].strip()
                        next_start = max(start + 1, space_pos - self.chunk_overlap)
                    else:
                        chunk_text = text[start:end].strip()
                        next_start = max(start + 1, end - self.chunk_overlap)
            else:
                chunk_text = text[start:].strip()
                next_start = text_length

            if chunk_text:
                chunk_id = f"{doc_id}_p{page_num}_c{chunk_idx}"
                chunks.append({
                    "id": chunk_id,
                    "document": chunk_text,
                    "metadata": {
                        "document_id": doc_id,
                        "document_name": doc_name,
                        "page_number": page_num,
                        "department": department,
                        "category": category,
                        "chunk_index": chunk_idx
                    }
                })
                chunk_idx += 1

            start = next_start

        return chunks

    def chunk_document_pages(
        self,
        pages_content: List[Dict[str, Any]],
        doc_id: str,
        doc_name: str,
        department: str = "General",
        category: str = "General"
    ) -> List[Dict[str, Any]]:
        """
        Chunks all pages of a document and returns list of chunk dicts.
        """
        all_chunks = []
        for page in pages_content:
            page_chunks = self.chunk_page_text(page, doc_id, doc_name, department, category)
            all_chunks.extend(page_chunks)
        return all_chunks
