"""OCR service — extracts text from images using Google Cloud Vision / Gemini Vision.

Primary path: **Google Cloud Vision API** via Gemini Vision (``gemini-3.1-flash``
multimodal model). The model processes uploaded documents (Aadhaar cards, Ration
Cards, BPL certificates) and returns structured text extraction.

Fallback path: ``google-cloud-vision`` SDK ``ImageAnnotatorClient`` for document
text detection when Gemini Vision is unavailable.

Google Services:
    - **Google Cloud Vision API** — document OCR for uploaded government IDs
    - **Gemini API** (``gemini-3.1-flash``) — primary vision/OCR model
"""
from __future__ import annotations

import io

from app.core.logging import get_logger
from app.services.gemini_service import analyze_image

logger = get_logger()


async def extract_text_from_image(image_bytes: bytes, mime_type: str = "image/jpeg") -> str:
    """Extract all text from an image using Gemini Vision (primary) or Cloud Vision SDK (fallback).

    Primary: Sends image to ``gemini-3.1-flash`` with an extraction prompt.
    Fallback 1: Uses ``google-cloud-vision`` ``ImageAnnotatorClient.document_text_detection``.
    Fallback 2: Uses ``pytesseract`` for purely local OCR.

    Args:
        image_bytes: Raw bytes of the image file.
        mime_type: MIME type of the image (e.g. ``image/jpeg``, ``image/png``).

    Returns:
        Extracted text string. Empty string if all methods fail.
    """
    # ── Primary: Gemini Vision (gemini-3.1-flash multimodal) ──────────────────
    try:
        prompt = (
            "Extract ALL text visible in this image, verbatim. "
            "Preserve structure. Return only the extracted text, nothing else."
        )
        return await analyze_image(image_bytes, prompt, mime_type)
    except Exception as exc:
        logger.warning("gemini_ocr_failed", error=str(exc), fallback="google-cloud-vision")

    # ── Fallback 1: Google Cloud Vision API SDK ────────────────────────────────
    try:
        from google.cloud import vision  # google-cloud-vision SDK

        vision_client = vision.ImageAnnotatorClient()
        image = vision.Image(content=image_bytes)
        response = vision_client.document_text_detection(image=image)
        if response.full_text_annotation and response.full_text_annotation.text:
            logger.info("cloud_vision_ocr_success")
            return response.full_text_annotation.text
    except Exception as exc2:
        logger.warning("cloud_vision_ocr_failed", error=str(exc2), fallback="pytesseract")

    # ── Fallback 2: pytesseract (local, no network) ────────────────────────────
    try:
        from PIL import Image
        import pytesseract

        img = Image.open(io.BytesIO(image_bytes))
        return pytesseract.image_to_string(img)
    except Exception as exc3:
        logger.error("all_ocr_methods_failed", error=str(exc3))
        return ""
