"""Explanation Agent — enriches scheme details with plain-language explanations."""
from __future__ import annotations

from app.core.logging import get_logger
from app.schemas.scheme import SchemeResult
from app.services.gemini_service import generate_json

logger = get_logger()

_SYSTEM = """You are a government scheme explanation assistant for India.
Explain these government schemes to a low-literacy Indian citizen in simple, clear language.
Return ONLY a valid JSON array of objects. Each object must relate to the provided schemes and have these exact keys:
- id: the unique short slug of the scheme provided to you
- benefit_summary: 2-3 sentence plain-language explanation of what the scheme provides
- eligibility_summary: key eligibility criteria as a clear sentence
- documents_required: list of 4-6 required documents
- how_to_apply: list of 4-6 clear numbered steps to apply
- benefit_amount: the monetary or non-monetary benefit (string)
- official_url: official application URL
- application_mode: "Online", "Offline", or "Both"
Keep language simple enough for a 7th-grade reading level. Be accurate."""

async def run_batch(schemes: list[SchemeResult]) -> list[SchemeResult]:
    if not schemes:
        return []
    try:
        scheme_texts = []
        for s in schemes:
            scheme_texts.append(
                f"[{s.id}]\nName: {s.name}\nMinistry: {s.ministry}\nCurrent summary: {s.benefit_summary}\n"
            )
        
        prompt = (
            f"Explain these {len(schemes)} Indian government schemes in detail:\n\n"
            + "\n---\n".join(scheme_texts) +
            f"\n\nReturn an array of enriched JSON objects (one for each scheme) with documents, steps, and eligibility details."
        )
        
        data = await generate_json(prompt, system_instruction=_SYSTEM)
        
        if isinstance(data, dict) and "schemes" in data:
            data = data["schemes"]
        if not isinstance(data, list):
            logger.warning("explanation_agent_bad_batch_response", type=type(data).__name__)
            return schemes
            
        enriched_map = {}
        for item in data:
            if isinstance(item, dict) and "id" in item:
                enriched_map[item["id"]] = item
                
        results = []
        for scheme in schemes:
            enrichment = enriched_map.get(scheme.id, {})
            results.append(SchemeResult(
                **{
                    **scheme.model_dump(),
                    "benefit_summary": enrichment.get("benefit_summary") or scheme.benefit_summary,
                    "eligibility_summary": enrichment.get("eligibility_summary") or scheme.eligibility_summary,
                    "documents_required": list(enrichment.get("documents_required") or scheme.documents_required),
                    "how_to_apply": list(enrichment.get("how_to_apply") or scheme.how_to_apply),
                    "benefit_amount": enrichment.get("benefit_amount") or scheme.benefit_amount,
                    "official_url": enrichment.get("official_url") or scheme.official_url,
                    "application_mode": enrichment.get("application_mode") or scheme.application_mode,
                }
            ))
        return results

    except Exception as exc:
        logger.warning("explanation_agent_batch_failed", count=len(schemes), error=str(exc))
        return schemes

async def run(scheme: SchemeResult) -> SchemeResult:
    res = await run_batch([scheme])
    return res[0]
