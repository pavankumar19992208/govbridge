"""Profile Agent — extracts structured profile context from free-text queries."""
from __future__ import annotations

from app.core.logging import get_logger
from app.schemas.scheme import ProfileContext
from app.services.gemini_service import generate_json

logger = get_logger()

_SYSTEM = (
    "You are a profile extraction assistant for Indian government scheme queries. "
    "Extract user profile attributes from the query text. "
    "Return ONLY valid JSON with these keys: state, occupation, income_bracket, gender, category. "
    "Use null for any attribute not explicitly or strongly implied. "
    "Never hallucinate attributes not mentioned. "
    "category must be one of: General, OBC, SC, ST, or null. "
    "occupation examples: farmer, student, daily_wage, govt_employee, self_employed, senior_citizen. "
    "income_bracket examples: 'Below ₹1 Lakh', '₹1-2 Lakh', '₹2-5 Lakh', 'Above ₹5 Lakh'."
)


async def run(query: str, existing_profile: ProfileContext | None = None) -> ProfileContext:
    """Extract profile data from query and merge with existing profile."""
    try:
        prompt = f"Extract profile attributes from this query: {query}"
        data = await generate_json(prompt, system_instruction=_SYSTEM)

        extracted = ProfileContext(
            state=data.get("state"),
            occupation=data.get("occupation"),
            income_bracket=data.get("income_bracket"),
            gender=data.get("gender"),
            category=data.get("category"),
        )

        if existing_profile:
            # Existing wins on conflict
            return ProfileContext(
                state=existing_profile.state or extracted.state,
                occupation=existing_profile.occupation or extracted.occupation,
                income_bracket=existing_profile.income_bracket or extracted.income_bracket,
                gender=existing_profile.gender or extracted.gender,
                category=existing_profile.category or extracted.category,
            )

        return extracted
    except Exception as exc:
        logger.warning("profile_agent_failed", error=str(exc))
        return existing_profile or ProfileContext()
