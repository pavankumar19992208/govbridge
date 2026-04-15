"""Speech transcription service using Google Cloud Speech-to-Text."""
from __future__ import annotations

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger()
settings = get_settings()


async def transcribe_audio(audio_bytes: bytes, language_code: str = "hi-IN") -> tuple[str, float]:
    """Transcribe audio bytes. Returns (transcript, confidence)."""
    try:
        from google.cloud import speech

        client = speech.SpeechClient()
        audio = speech.RecognitionAudio(content=audio_bytes)
        config = speech.RecognitionConfig(
            encoding=speech.RecognitionConfig.AudioEncoding.WEBM_OPUS,
            sample_rate_hertz=48000,
            language_code=language_code,
            alternative_language_codes=["en-IN"],
            enable_automatic_punctuation=True,
        )
        response = client.recognize(config=config, audio=audio)
        if response.results:
            alt = response.results[0].alternatives[0]
            return alt.transcript, alt.confidence
        return "", 0.0
    except Exception as exc:
        logger.error("speech_transcription_failed", error=str(exc))
        return "", 0.0
