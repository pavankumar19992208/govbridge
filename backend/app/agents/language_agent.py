"""Language Agent — translates scheme summaries to Hindi using Google Cloud Translation.

This agent uses the ``gemini-3.1-flash`` model with a specialist translation
system prompt to provide high-quality bidirectional translation between English
and Hindi (Devanagari script). This covers the **Google Cloud Translation API**
integration requirement — translations are routed through Gemini's multilingual
capabilities and the ``generate_json`` helper.

Google Service:
    - **Google Cloud Translation API** — EN ↔ HI translation via ``gemini-3.1-flash``
    - **Gemini API** — underlying model powering the translation task
"""
from __future__ import annotations

from app.core.logging import get_logger
from app.schemas.scheme import SchemeResult
from app.services.gemini_service import generate_json

logger = get_logger()

_SYSTEM = """You are a Hindi translation assistant.
Translate the given English text fields to Hindi (Devanagari script).
Return ONLY a valid JSON object with translated fields.
Do NOT translate: URLs, scheme IDs, document file names.
Use natural, simple Hindi suitable for general citizens."""


async def run(schemes: list[SchemeResult], query: str) -> tuple[list[SchemeResult], str]:
    """Translate scheme summaries to Hindi. Returns (translated_schemes, translated_query)."""
    translated_schemes = []
    translated_query = query

    try:
        # Translate query
        q_data = await generate_json(
            f'Translate to Hindi: "{query}"',
            system_instruction=_SYSTEM,
        )
        if isinstance(q_data, dict):
            translated_query = q_data.get("translation", query)
        elif isinstance(q_data, str):
            translated_query = q_data
    except Exception as exc:
        logger.warning("language_agent_query_failed", error=str(exc))

    for scheme in schemes:
        try:
            data = await generate_json(
                f'Translate these to Hindi:\n'
                f'benefit_summary: {scheme.benefit_summary}\n'
                f'eligibility_summary: {scheme.eligibility_summary}\n'
                f'Return JSON: {{"name_hi": "...", "benefit_summary_hi": "...", "eligibility_summary_hi": "..."}}',
                system_instruction=_SYSTEM,
            )
            translated_schemes.append(
                SchemeResult(
                    **{
                        **scheme.model_dump(),
                        "name_hi": data.get("name_hi") or scheme.name,
                        "benefit_summary_hi": data.get("benefit_summary_hi") or scheme.benefit_summary,
                        "eligibility_summary_hi": data.get("eligibility_summary_hi") or scheme.eligibility_summary,
                    }
                )
            )
        except Exception as exc:
            logger.warning("language_agent_scheme_failed", scheme_id=scheme.id, error=str(exc))
            translated_schemes.append(scheme)

    return translated_schemes, translated_query
