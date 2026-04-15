"""Gemini API service — all generative AI calls go through here."""
from __future__ import annotations

import json
import re
from typing import Any

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.core.logging import get_logger

logger = get_logger()
settings = get_settings()

client: genai.Client | None = None

def _init_gemini() -> None:
    global client
    if client is None:
        client = genai.Client(api_key=settings.GOOGLE_API_KEY)


def _clean_json(text: str) -> str:
    """Strip markdown code fences and extract raw JSON."""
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
    """Generate text using Gemini. Returns the raw text response."""
    _init_gemini()
    try:
        config_kwargs: dict[str, Any] = {
            "temperature": temperature,
            "max_output_tokens": 8192,
        }
        if system_instruction:
            config_kwargs["system_instruction"] = system_instruction
        if use_search:
            config_kwargs["tools"] = [{"google_search": {}}]

        config = types.GenerateContentConfig(**config_kwargs)
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config=config,
        )
        return response.text or ""
    except Exception as exc:
        logger.error("gemini_error", error=str(exc))
        raise


async def generate_json(
    prompt: str,
    system_instruction: str | None = None,
    use_search: bool = False,
    temperature: float = 0.2,
) -> Any:
    """Generate and parse JSON from Gemini. Returns parsed object."""
    raw = await generate_text(prompt, system_instruction, use_search, temperature)
    cleaned = _clean_json(raw)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Try extracting the first JSON object/array
        match = re.search(r"(\[.*\]|\{.*\})", cleaned, re.DOTALL)
        if match:
            return json.loads(match.group(1))
        logger.error("json_parse_failed", raw=raw[:500])
        raise ValueError(f"Could not parse JSON from Gemini response: {raw[:200]}")


async def analyze_image(image_bytes: bytes, prompt: str, mime_type: str = "image/jpeg") -> str:
    """Send image bytes to Gemini Vision and return text response."""
    _init_gemini()
    try:
        image_part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=[prompt, image_part],
        )
        return response.text or ""
    except Exception as exc:
        logger.error("gemini_vision_error", error=str(exc))
        raise

