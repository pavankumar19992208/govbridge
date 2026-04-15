"""Primary Orchestrator Agent — coordinates all sub-agents."""
from __future__ import annotations

import asyncio
import uuid
from datetime import datetime

from app.agents import discovery_agent, explanation_agent, language_agent, profile_agent, task_agent
from app.core.logging import get_logger
from app.schemas.scheme import ProfileContext, SchemeResult, SchemeSearchResponse

logger = get_logger()

async def run(
    query: str,
    profile: ProfileContext | None,
    language: str,
    session_id: str,
    exclude_ids: list[str] | None = None,
) -> SchemeSearchResponse:
    """Orchestrate all sub-agents to produce a full scheme search response."""
    start = datetime.utcnow()
    search_id = str(uuid.uuid4())

    logger.info("orchestrator_start", session_id=session_id, query=query[:100], language=language)

    # Step 1: Enrich profile
    enriched_profile = ProfileContext()
    try:
        enriched_profile = await asyncio.wait_for(
            profile_agent.run(query, profile), timeout=30
        )
        logger.info("profile_agent_done", session_id=session_id)
    except asyncio.TimeoutError:
        logger.warning("profile_agent_timeout", session_id=session_id)
    except Exception as exc:
        logger.warning("profile_agent_error", session_id=session_id, error=str(exc))

    # Step 2: Discover schemes
    schemes: list[SchemeResult] = []

    schemes = await asyncio.wait_for(
        discovery_agent.run(query, enriched_profile, language, exclude_ids=exclude_ids), timeout=30
    )
    logger.info("discovery_agent_done", session_id=session_id, count=len(schemes))

    if schemes:
        try:
            # Send all top 6 schemes to the batched explanation agent
            enriched_schemes = await asyncio.wait_for(
                explanation_agent.run_batch(schemes[:6]), timeout=60
            )

            # Combine enriched ones with the rest (if any beyond 6)
            schemes = enriched_schemes + schemes[6:]
            logger.info("explanation_agent_done", session_id=session_id)
        except Exception as exc:
            logger.warning("explanation_gather_error", session_id=session_id, error=str(exc))

    # Step 4: Translate if Hindi requested
    query_understood = query
    if language == "hi" and schemes:
        try:
            schemes, query_understood = await asyncio.wait_for(
                language_agent.run(schemes, query), timeout=30
            )
            logger.info("language_agent_done", session_id=session_id)
        except asyncio.TimeoutError:
            logger.warning("language_agent_timeout", session_id=session_id)
        except Exception as exc:
            logger.warning("language_agent_error", session_id=session_id, error=str(exc))

    # Step 5: Create tasks if intent detected
    try:
        await asyncio.wait_for(
            task_agent.run(query, schemes, session_id), timeout=15
        )
    except Exception:
        pass

    duration_ms = (datetime.utcnow() - start).total_seconds() * 1000
    logger.info(
        "orchestrator_done",
        session_id=session_id,
        duration_ms=round(duration_ms, 2),
        schemes_found=len(schemes),
    )

    return SchemeSearchResponse(
        schemes=schemes,
        query_understood=query_understood,
        total_found=len(schemes),
        search_id=search_id,
        language_used=language,
    )
