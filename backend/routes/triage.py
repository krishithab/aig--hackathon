"""
Synapse Health — Triage API Route
Orchestrates: Rule Tree → (NER Scrub) → (LLM Fallback)
"""

import time
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from ..engine import rule_tree, llm_fallback
from ..fhir.mapper import build_questionnaire_response
from ..session.manager import update_session

router = APIRouter()


class TriageRequest(BaseModel):
    sessionId: str
    language: str = "en"
    bodyRegions: List[str]
    painType: Optional[str] = None
    severity: int = 5
    duration: Optional[str] = None
    additionalNotes: str = ""


class TriageResponse(BaseModel):
    triage: dict
    fhir: dict
    latency_ms: float
    session_id: str


@router.post("/triage", response_model=TriageResponse)
async def run_triage(req: TriageRequest):
    """
    Run dual-layer triage: Rule Tree first, LLM fallback if needed.
    """
    start = time.perf_counter()

    if not req.bodyRegions:
        raise HTTPException(status_code=400, detail="At least one body region is required")

    # ── Layer 1: Rule Tree ──
    result = rule_tree.evaluate(
        body_regions=req.bodyRegions,
        pain_type=req.painType,
        severity=req.severity,
        duration=req.duration,
        additional_notes=req.additionalNotes,
    )

    # ── Layer 2: LLM Fallback (if rule tree returns None) ──
    if result is None:
        result = llm_fallback.evaluate({
            "bodyRegions": req.bodyRegions,
            "painType": req.painType,
            "severity": req.severity,
            "duration": req.duration,
            "additionalNotes": req.additionalNotes,
        })

    # ── Build FHIR payload ──
    fhir = build_questionnaire_response(
        session_id=req.sessionId,
        body_regions=req.bodyRegions,
        pain_type=req.painType,
        severity=req.severity,
        duration=req.duration,
        additional_notes=req.additionalNotes,
    )

    # ── Update session ──
    update_session(req.sessionId, {
        "answers": {
            "bodyRegions": req.bodyRegions,
            "painType": req.painType,
            "severity": req.severity,
            "duration": req.duration,
            "additionalNotes": req.additionalNotes,
        },
        "triage_result": result,
        "status": "triaged",
    })

    elapsed = (time.perf_counter() - start) * 1000  # ms

    return TriageResponse(
        triage=result,
        fhir=fhir,
        latency_ms=round(elapsed, 2),
        session_id=req.sessionId,
    )
