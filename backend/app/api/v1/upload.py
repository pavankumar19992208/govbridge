"""Document upload and analysis API route."""
from __future__ import annotations

import json
import re
from typing import Any

from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from app.core.config import get_settings
from app.core.logging import get_logger
from app.schemas.common import APIResponse
from app.schemas.scheme import ProfileContext
from app.services.gemini_service import analyze_image, generate_json
from app.services.ocr_service import extract_text_from_image

router = APIRouter(prefix="/upload", tags=["upload"])
logger = get_logger()
settings = get_settings()

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}


@router.post("/analyze")
async def analyze_upload(request: Request, file: UploadFile = File(...)) -> Any:
    """Analyze uploaded image or document, extract text and profile fields."""
    try:
        content_type = file.content_type or ""
        if content_type not in ALLOWED_MIME_TYPES:
            raise HTTPException(
                status_code=422,
                detail=f"Unsupported file type: {content_type}. Allowed: jpeg, png, webp, pdf",
            )

        file_bytes = await file.read()
        if len(file_bytes) > settings.max_upload_bytes:
            raise HTTPException(
                status_code=422,
                detail=f"File too large. Maximum size is {settings.MAX_UPLOAD_SIZE_MB}MB.",
            )

        if content_type in {"image/jpeg", "image/png", "image/webp"}:
            prompt = (
                "Extract all text from this document image. "
                "Then identify key personal details. "
                "Return JSON with keys: raw_text (string), extracted_profile (object with: "
                "state, occupation, income_bracket, gender, category — null if not found)."
            )
            raw_response = await analyze_image(file_bytes, prompt, content_type)
            try:
                cleaned = re.sub(r"^```(?:json)?\s*", "", raw_response.strip(), flags=re.MULTILINE)
                cleaned = re.sub(r"\s*```$", "", cleaned, flags=re.MULTILINE).strip()
                data = json.loads(cleaned)
            except json.JSONDecodeError:
                data = {"raw_text": raw_response, "extracted_profile": {}}
        else:
            raw_text = await extract_text_from_image(file_bytes, mime_type="application/pdf")
            profile_data = await generate_json(
                f"Extract profile from this text: {raw_text[:2000]}",
                system_instruction="Return JSON with: state, occupation, income_bracket, gender, category (null if not found).",
            )
            data = {"raw_text": raw_text, "extracted_profile": profile_data}

        extracted = data.get("extracted_profile") or {}
        profile_context = ProfileContext(
            state=extracted.get("state"),
            occupation=extracted.get("occupation"),
            income_bracket=extracted.get("income_bracket"),
            gender=extracted.get("gender"),
            category=extracted.get("category"),
        )

        return APIResponse.ok({
            "raw_text": data.get("raw_text", ""),
            "description": data.get("raw_text", "")[:500],
            "extracted_profile": profile_context.model_dump(),
        }).model_dump(mode="json")
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("upload_analyze_error", error=str(exc))
        return APIResponse.fail("Failed to analyze document.").model_dump(mode="json")
