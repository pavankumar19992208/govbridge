"""Discovery Agent — finds relevant government schemes using Gemini + Search Grounding."""
from __future__ import annotations

from datetime import date

from app.core.logging import get_logger
from app.schemas.scheme import ProfileContext, SchemeResult
from app.services.gemini_service import generate_json

logger = get_logger()

_SYSTEM = """You are a GovTech assistant helping Indian citizens find government schemes.
Find real, currently active Indian government schemes that match the user's profile and query.
Use Google Search to find live, accurate scheme data from official sources (india.gov.in, myscheme.gov.in, ministry websites).

Return ONLY a valid JSON array of 6-10 scheme objects. Each object must have these exact keys:
- id: a unique slug (e.g. "pm-kisan-2024")
- name: full scheme name in English
- ministry: ministry or department name
- category: one of agriculture, education, health, finance, women, housing, skill, social
- benefit_summary: 1-2 sentence description of what the scheme provides
- eligibility_summary: key eligibility criteria in 1-2 sentences
- confidence_score: float 0.0-1.0 showing how well it matches the profile
- benefit_amount: monetary benefit if applicable (e.g. "₹6000/year") or null
- deadline: application deadline in YYYY-MM-DD format or null
- official_url: official government URL or null
- documents_required: list of 3-5 required documents
- how_to_apply: list of 3-5 application steps
- application_mode: "Online", "Offline", or "Both"
- total_beneficiaries: approximate number as string or null

Rank schemes by relevance to profile. Prioritize schemes the user is most likely eligible for.
Return ONLY the JSON array, no other text."""


async def run(query: str, profile: ProfileContext, language: str = "en", exclude_ids: list[str] | None = None) -> list[SchemeResult]:
    """Find government schemes matching the query and profile."""
    try:
        profile_desc = _build_profile_desc(profile)
        
        exclusion_text = ""
        if exclude_ids:
            exclusion_text = f"\nIMPORTANT: DO NOT return any of these specific scheme slugs/IDs: {', '.join(exclude_ids)}\n"

        prompt = (
            f"Find Indian government schemes for this user.\n\n"
            f"User query: {query}\n"
            f"User profile: {profile_desc}\n{exclusion_text}\n"
            f"Search for relevant, active schemes and return as JSON array."
        )

        data = await generate_json(prompt, system_instruction=_SYSTEM, use_search=True)

        if isinstance(data, dict) and "schemes" in data:
            data = data["schemes"]

        if not isinstance(data, list):
            logger.warning("discovery_bad_response", type=type(data).__name__, data=str(data)[:200])
            return []

        schemes = []
        for item in data[:10]:
            try:
                scheme = _parse_scheme(item)
                schemes.append(scheme)
            except Exception as e:
                logger.warning("scheme_parse_error", error=str(e), item=str(item)[:100])
                continue

        return schemes

    except Exception as exc:
        logger.error("discovery_agent_failed", error=str(exc))
        # Important: Don't swallow the error inside the agent. Raise it so the orchestrator
        # and API endpoints can tell the user if it's a quota limit / configuration issue.
        raise RuntimeError(f"Agent processing failed: {str(exc)}") from exc


def _build_profile_desc(profile: ProfileContext | None) -> str:
    if not profile:
        return "General citizen"
    parts = []
    if getattr(profile, "state", None):
        parts.append(f"State: {profile.state}")
    if profile.occupation:
        parts.append(f"Occupation: {profile.occupation}")
    if profile.income_bracket:
        parts.append(f"Income: {profile.income_bracket}")
    if profile.gender:
        parts.append(f"Gender: {profile.gender}")
    if profile.category:
        parts.append(f"Category: {profile.category}")
    return ", ".join(parts) if parts else "General citizen"


def _parse_scheme(item: dict) -> SchemeResult:
    deadline = None
    if item.get("deadline"):
        try:
            deadline = date.fromisoformat(str(item["deadline"]))
        except (ValueError, TypeError):
            deadline = None

    days_to_deadline = None
    if deadline:
        days_to_deadline = (deadline - date.today()).days

    confidence = float(item.get("confidence_score", 0.5))
    confidence = max(0.0, min(1.0, confidence))

    return SchemeResult(
        id=str(item.get("id", f"scheme-{hash(str(item.get('name', '')))}")),
        name=str(item.get("name", "Unknown Scheme")),
        ministry=str(item.get("ministry", "Government of India")),
        category=str(item.get("category", "social")),
        benefit_summary=str(item.get("benefit_summary", "")),
        eligibility_summary=str(item.get("eligibility_summary", "")),
        confidence_score=confidence,
        deadline=deadline,
        days_to_deadline=days_to_deadline,
        official_url=item.get("official_url"),
        benefit_amount=item.get("benefit_amount"),
        documents_required=list(item.get("documents_required") or []),
        how_to_apply=list(item.get("how_to_apply") or []),
        application_mode=item.get("application_mode", "Online"),
        total_beneficiaries=item.get("total_beneficiaries"),
    )
