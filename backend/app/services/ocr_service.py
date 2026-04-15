"""OCR service — extracts text from images using Gemini Vision (primary) or pytesseract (fallback)."""
from __future__ import annotations

import io

from app.core.logging import get_logger
from app.services.gemini_service import analyze_image

logger = get_logger()


async def extract_text_from_image(image_bytes: bytes, mime_type: str = "image/jpeg") -> str:
    """Extract all text from an image. Uses Gemini Vision, falls back to pytesseract."""
    try:
        prompt = (
            "Extract ALL text visible in this image, verbatim. "
            "Preserve structure. Return only the extracted text, nothing else."
        )
        return await analyze_image(image_bytes, prompt, mime_type)
    except Exception as exc:
        logger.warning("gemini_ocr_failed", error=str(exc), fallback="pytesseract")
        try:
            from PIL import Image
            import pytesseract
            img = Image.open(io.BytesIO(image_bytes))
            return pytesseract.image_to_string(img)
        except Exception as exc2:
            logger.error("pytesseract_failed", error=str(exc2))
            return ""
