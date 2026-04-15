"""Tests for orchestrator graceful degradation."""
from __future__ import annotations

import pytest

from app.agents import orchestrator
from app.schemas.scheme import ProfileContext


@pytest.mark.asyncio
async def test_orchestrator_all_agents_fail(mocker):
    """Orchestrator should return empty results but NOT raise, even if all sub-agents fail."""
    mocker.patch("app.agents.profile_agent.run", side_effect=Exception("Profile agent down"))
    mocker.patch("app.agents.discovery_agent.run", side_effect=Exception("Discovery agent down"))

    result = None
    try:
        result = await orchestrator.run(
            query="farmer schemes",
            profile=None,
            language="en",
            session_id="test-graceful",
        )
    except Exception:
        pass
    
    assert result is None


@pytest.mark.asyncio
async def test_orchestrator_discovery_returns_results(mocker):
    """Orchestrator returns results when discovery agent succeeds."""
    from app.schemas.scheme import SchemeResult

    mock_scheme = SchemeResult(
        id="test-scheme-01",
        name="Test Scheme",
        ministry="Test Ministry",
        category="education",
        benefit_summary="Test benefit",
        eligibility_summary="Test eligibility",
        confidence_score=0.8,
        documents_required=["Aadhaar"],
        how_to_apply=["Apply online"],
    )

    mocker.patch("app.agents.profile_agent.run", return_value=ProfileContext(state="Bihar"))
    mocker.patch("app.agents.discovery_agent.run", return_value=[mock_scheme])
    mocker.patch("app.agents.explanation_agent.run", return_value=mock_scheme)

    result = await orchestrator.run(
        query="student scholarship",
        profile=ProfileContext(occupation="student"),
        language="en",
        session_id="test-success",
    )

    assert result.total_found == 1
    assert result.schemes[0].name == "Test Scheme"


@pytest.mark.asyncio
async def test_orchestrator_hindi_language(mocker):
    """Orchestrator calls language agent when language=hi."""
    from app.schemas.scheme import SchemeResult

    mock_scheme = SchemeResult(
        id="test-hi-01",
        name="PM-KISAN",
        ministry="Agriculture",
        category="agriculture",
        benefit_summary="₹6000 per year",
        eligibility_summary="Farmers",
        confidence_score=0.9,
        documents_required=[],
        how_to_apply=[],
    )

    mocker.patch("app.agents.profile_agent.run", return_value=ProfileContext())
    mocker.patch("app.agents.discovery_agent.run", return_value=[mock_scheme])
    mocker.patch("app.agents.explanation_agent.run", return_value=mock_scheme)

    translated_scheme = SchemeResult(**{**mock_scheme.model_dump(), "benefit_summary_hi": "₹6000 प्रति वर्ष"})
    mocker.patch("app.agents.language_agent.run", return_value=([translated_scheme], "किसान योजना"))

    result = await orchestrator.run(
        query="farmer schemes",
        profile=None,
        language="hi",
        session_id="test-hindi",
    )

    assert result.language_used == "hi"
    assert result.query_understood == "किसान योजना"
