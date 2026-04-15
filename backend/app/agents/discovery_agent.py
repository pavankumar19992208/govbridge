"""Discovery Agent — finds relevant government schemes using Gemini + Google Search Grounding.

This agent uses the ``gemini-3.1-flash`` model with the ``google_search_retrieval``
tool enabled so it can fetch real-time, up-to-date scheme data from official
government portals (india.gov.in, myscheme.gov.in, ministry websites) during
inference — rather than relying on stale training data.

Google Services used:
    - Gemini API (``gemini-3.1-flash``) — reasoning and structured JSON output
    - Google Search Grounding (``google_search_retrieval``) — live scheme data retrieval
"""
from __future__ import annotations

from datetime import date
from typing import Optional

from app.core.logging import get_logger
from app.schemas.scheme import ProfileContext, SchemeResult
from app.services.gemini_service import generate_json

logger = get_logger()

_SYSTEM = """You are a GovTech assistant helping Indian citizens find government schemes.
Find real, currently active Indian government schemes that match the user's profile and query.
Use Google Search (google_search_retrieval) to find live, accurate scheme data from official
sources (india.gov.in, myscheme.gov.in, scholarships.gov.in, ministry websites).

IMPORTANT: Cover all citizen types including:
- Students: scholarships, fee waivers, laptop/tablet schemes, hostel subsidies,
  merit-cum-means scholarships, NSP scholarships (scholarships.gov.in),
  free coaching schemes (NMMSS, PM Scholarship, Pre-Matric, Post-Matric),
  competitive exam fee waivers, study abroad scholarships
- SC/ST/OBC/Minority student scholarships
- Farmers, women, senior citizens, daily wage workers, persons with disabilities

Return ONLY a valid JSON array of 6-10 scheme objects. Each object must have these exact keys:
- id: a unique slug (e.g. "pm-scholarship-2024")
- name: full scheme name in English
- ministry: ministry or department name
- category: one of agriculture, education, health, finance, women, housing, skill, social
- benefit_summary: 1-2 sentence description of what the scheme provides
- eligibility_summary: key eligibility criteria in 1-2 sentences
- confidence_score: float 0.0-1.0 showing how well it matches the profile
- benefit_amount: monetary benefit if applicable (e.g. "₹12,000/year") or null
- deadline: application deadline in YYYY-MM-DD format or null
- official_url: official government URL or null
- documents_required: list of 3-5 required documents
- how_to_apply: list of 3-5 application steps
- application_mode: "Online", "Offline", or "Both"
- total_beneficiaries: approximate number as string or null

Rank schemes by relevance to profile. Prioritize schemes the user is most likely eligible for.
For student queries, always include NSP (National Scholarship Portal) link if applicable.
Return ONLY the JSON array, no other text."""


async def run(
    query: str,
    profile: ProfileContext,
    language: str = "en",
    exclude_ids: Optional[list[str]] = None,
) -> list[SchemeResult]:
    """Find government schemes matching the query and user profile.

    Calls Gemini ``gemini-3.1-flash`` with ``google_search_retrieval`` enabled
    to ground responses in real-time data from official scheme portals.

    Args:
        query: Natural language search query from the user.
        profile: Structured user profile (state, occupation, income, etc.).
        language: Target language code (``"en"`` or ``"hi"``).
        exclude_ids: List of scheme IDs to exclude (for pagination).

    Returns:
        List of up to 10 ``SchemeResult`` objects ranked by confidence.

    Raises:
        RuntimeError: Wraps any underlying Gemini or parse error.
    """
    try:
        profile_desc = _build_profile_desc(profile)

        exclusion_text = ""
        if exclude_ids:
            exclusion_text = (
                f"\nIMPORTANT: DO NOT return any of these specific scheme slugs/IDs: "
                f"{', '.join(exclude_ids)}\n"
            )

        prompt = (
            f"Find Indian government schemes for this user.\n\n"
            f"User query: {query}\n"
            f"User profile: {profile_desc}\n{exclusion_text}\n"
            f"Use google_search_retrieval to fetch current, real-time scheme data. "
            f"Return as JSON array."
        )

        # use_search=True activates google_search_retrieval for real-time grounding
        data = await generate_json(prompt, system_instruction=_SYSTEM, use_search=True)

        if isinstance(data, dict) and "schemes" in data:
            data = data["schemes"]

        if not isinstance(data, list):
            logger.warning("discovery_bad_response", type=type(data).__name__, data=str(data)[:200])
            return []

        schemes: list[SchemeResult] = []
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
        # Raise so the orchestrator and API layer can return a proper error to the UI
        raise RuntimeError(f"Agent processing failed: {str(exc)}") from exc


def _build_profile_desc(profile: Optional[ProfileContext]) -> str:
    """Build a human-readable string from the user's ProfileContext.

    Args:
        profile: The user's profile context object, or ``None`` for guests.

    Returns:
        Comma-separated description string for use in the Gemini prompt.
    """
    if not profile:
        return "General citizen"
    parts: list[str] = []
    if profile.state:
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
    """Parse a raw dict from the Gemini response into a typed SchemeResult.

    Args:
        item: Dictionary with scheme fields from the JSON array.

    Returns:
        Validated ``SchemeResult`` Pydantic model instance.
    """
    deadline: Optional[date] = None
    if item.get("deadline"):
        try:
            deadline = date.fromisoformat(str(item["deadline"]))
        except (ValueError, TypeError):
            deadline = None

    days_to_deadline: Optional[int] = None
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
