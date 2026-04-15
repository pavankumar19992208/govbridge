"""Voice transcription API route."""
from __future__ import annotations
from typing import Any
from fastapi import APIRouter, File, Request, UploadFile
from app.core.logging import get_logger
from app.core.security import limiter
from app.schemas.common import APIResponse
from app.services.speech_service import transcribe_audio

router = APIRouter(prefix="/voice", tags=["voice"])
logger = get_logger()


@router.post("/transcribe")
async def transcribe_voice(
    request: Request,
    file: UploadFile = File(...),
    language: str = "hi-IN",
) -> Any:
    """Transcribe audio file to text using Google Speech-to-Text."""
    try:
        audio_bytes = await file.read()
        transcript, confidence = await transcribe_audio(audio_bytes, language_code=language)
        return APIResponse.ok({"transcript": transcript, "confidence": round(confidence, 3)}).model_dump(mode="json")
    except Exception as exc:
        logger.error("transcribe_error", error=str(exc))
        return APIResponse.fail("Transcription failed.").model_dump(mode="json")
