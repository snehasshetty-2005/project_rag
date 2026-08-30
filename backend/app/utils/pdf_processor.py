import re
import logging
from typing import List, Dict, Any
from pypdf import PdfReader

logger = logging.getLogger("campusconnect.pdf_processor")


class PDFProcessor:
    @staticmethod
    def clean_text(text: str) -> str:
        """Clean extracted text: normalize whitespaces, remove excessive line breaks"""
        if not text:
            return ""
        # Replace multiple newlines with single newline
        text = re.sub(r'\n\s*\n+', '\n\n', text)
        # Replace non-breaking spaces and multiple horizontal spaces with single space
        text = re.sub(r'[ \t]+', ' ', text)
        # Strip leading/trailing whitespaces
        return text.strip()

    @classmethod
    def extract_text_by_pages(cls, file_path: str) -> List[Dict[str, Any]]:
        """
        Extracts text from a PDF file page by page.
        Returns a list of dicts: [{"page_number": int, "text": str}]
        """
        pages_content = []
        try:
            reader = PdfReader(file_path)
            total_pages = len(reader.pages)
            if total_pages == 0:
                raise ValueError("The provided PDF file contains 0 pages.")

            for i, page in enumerate(reader.pages):
                page_num = i + 1
                try:
                    raw_text = page.extract_text() or ""
                except Exception as extract_err:
                    logger.warning(f"Error extracting text from page {page_num}: {extract_err}")
                    raw_text = ""

                cleaned = cls.clean_text(raw_text)
                if cleaned:
                    pages_content.append({
                        "page_number": page_num,
                        "text": cleaned
                    })
                else:
                    logger.info(f"Page {page_num} had no extractable text.")

            return pages_content
        except Exception as e:
            logger.error(f"Failed to process PDF {file_path}: {e}")
            raise e
