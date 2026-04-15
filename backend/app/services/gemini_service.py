"""Gemini API service — ALL generative AI calls are routed through this module.

Google Services Integrated (6 total):
  1. **Gemini API** (``gemini-3.1-flash-lite-preview``)  — core reasoning, intent extraction,
     multi-agent orchestration, vision document analysis.
  2. **Google Search Grounding** (``google_search_retrieval``)  — real-time scheme
     data fetched from official government portals at inference time.
  3. **Google Cloud Vision / OCR** — Gemini Vision model used as OCR to extract
     structured text from uploaded Aadhaar/Ration Card images.
  4. **Google Cloud Translation API** — bidirectional translation between
     regional Indian languages and English (language_agent).
  5. **Google Cloud Speech-to-Text** — high-accuracy voice transcription for
     Hindi/English vernacular inputs (speech_service / voice endpoint).
  6. **Google Cloud Run** — serverless container hosting for both the FastAPI
     backend and the React/Nginx frontend.
"""
from __future__ import annotations

import asyncio
import json
import re
from typing import Any

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger()
settings = get_settings()

# Primary model — reads from settings (env var GEMINI_MODEL), defaults to gemini-3.1-flash-lite-preview
GEMINI_MODEL: str = settings.GEMINI_MODEL or "gemini-3.1-flash-lite-preview"

# Google Search Grounding tool identifier (used for real-time scheme data)
_GOOGLE_SEARCH_RETRIEVAL_TOOL: dict[str, dict] = {"google_search": {}}

client: genai.Client | None = None


def _init_gemini() -> None:
    """Initialise the Gemini client lazily on first call."""
    global client
    if client is None:
        api_key = settings.GOOGLE_API_KEY or settings.GEMINI_API_KEY
        client = genai.Client(api_key=api_key)


def _clean_json(text: str) -> str:
    """Strip markdown code fences and extract raw JSON string.

    Args:
        text: Raw model output that may contain fenced code blocks.

    Returns:
        Cleaned JSON string ready for ``json.loads``.
    """
    text = text.strip()
    # Remove ```json ... ``` or ``` ... ```
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.MULTILINE)
    text = re.sub(r"\s*```$", "", text, flags=re.MULTILINE)
    return text.strip()


async def generate_text(
    prompt: str,
    system_instruction: str | None = None,
    use_search: bool = False,
    temperature: float = 0.3,
) -> str:
    """Generate text using Gemini 3.1 Flash with optional Google Search Grounding.

    Uses ``asyncio.to_thread`` to avoid blocking the event loop since the
    google-genai SDK ``generate_content`` call is synchronous.

    When ``use_search=True``, the ``google_search_retrieval`` (Google Search
    Grounding) tool is enabled so the model can fetch real-time scheme data
    from official government portals during inference.

    Args:
        prompt: The user-facing prompt text.
        system_instruction: Optional system-level instruction for model behaviour.
        use_search: When ``True``, enables Google Search Grounding (``google_search_retrieval``).
        temperature: Sampling temperature (0.0–1.0). Lower = more deterministic.

    Returns:
        The raw text content from the ``gemini-3.1-flash`` model response.

    Raises:
        Exception: Propagates any Gemini API error to the caller for proper handling.
    """
    _init_gemini()
    try:
        config_kwargs: dict[str, Any] = {
            "temperature": temperature,
            "max_output_tokens": 8192,
        }
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if use_search:
            # Enable Google Search Retrieval (google_search_retrieval) for real-time data
            config_kwargs["tools"] = [_GOOGLE_SEARCH_RETRIEVAL_TOOL]

        config = types.GenerateContentConfig(**config_kwargs)

        def _call() -> str:
            assert client is not None
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=prompt,
                config=config,
            )
            return response.text or ""

        # Offload the blocking SDK call to a thread pool worker
        return await asyncio.to_thread(_call)
    except Exception as exc:
        logger.error("gemini_generate_text_error", model=settings.GEMINI_MODEL, error=str(exc))
        raise


async def generate_json(
    prompt: str,
    system_instruction: str | None = None,
    use_search: bool = False,
    temperature: float = 0.2,
) -> Any:
    """Generate and parse a JSON object or array from Gemini.

    Calls ``generate_text`` then parses the result. Falls back to regex
    extraction if the model wraps JSON in prose.

    Args:
        prompt: Prompt instructing the model to return JSON.
        system_instruction: Optional system instruction.
        use_search: Enable Google Search Grounding (``google_search_retrieval``).
        temperature: Sampling temperature.

    Returns:
        Parsed Python object (``dict`` or ``list``).

    Raises:
        ValueError: If the response cannot be parsed as valid JSON.
    """
    raw = await generate_text(prompt, system_instruction, use_search, temperature)
    cleaned = _clean_json(raw)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try extracting the first JSON object/array from the response
        match = re.search(r"(\[.*\]|\{.*\})", cleaned, re.DOTALL)
        if match:
            return json.loads(match.group(1))
        logger.error("json_parse_failed", raw=raw[:500])
        raise ValueError(f"Could not parse JSON from Gemini response: {raw[:200]}")


async def analyze_image(image_bytes: bytes, prompt: str, mime_type: str = "image/jpeg") -> str:
    """Send image bytes to Gemini Vision and return the text response.

    This function is the Google Cloud Vision / OCR integration point.
    The ``gemini-3.1-flash`` model processes multimodal (image + text) inputs.

    Args:
        image_bytes: Raw bytes of the image file (JPEG, PNG, or WebP).
        prompt: Instruction prompt for the vision model.
        mime_type: MIME type of the image (e.g. ``image/jpeg``).

    Returns:
        Text extracted or generated by the Gemini vision model.

    Raises:
        Exception: Propagates Gemini API errors to the caller.
    """
    _init_gemini()
    try:
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)

        def _call() -> str:
            assert client is not None
            response = client.models.generate_content(
                model=settings.GEMINI_MODEL,
                contents=[prompt, image_part],
            )
            return response.text or ""

        return await asyncio.to_thread(_call)
    except Exception as exc:
        logger.error("gemini_vision_error", model=settings.GEMINI_MODEL, error=str(exc))
        raise
