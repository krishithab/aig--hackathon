"""
Synapse Health — EMR Mock Integration Endpoint
Simulates an ABDM-compliant hospital EMR system accepting FHIR R4 payloads.
"""

import time
import uuid
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Dict, Any, Optional, List

from ..fhir.mapper import validate_fhir_payload

router = APIRouter()

# ── In-memory submission store (for demo/testing) ──
_submissions: List[Dict[str, Any]] = []

# ── Mock auth tokens ──
VALID_TOKENS = {
    "synapse-demo-token-2026",
    "abdm-test-bearer-key",
}


class FhirSubmitRequest(BaseModel):
    sessionId: str
    fhir: Dict[str, Any]
    triage: Optional[Dict[str, Any]] = None


class EmrResponse(BaseModel):
    caseId: str
    status: str
    hospital: str
    department: str
    timestamp: str
    fhir_valid: bool
    message: str


@router.post("/fhir/submit", response_model=EmrResponse)
async def submit_to_emr(req: FhirSubmitRequest):
    """
    Submit FHIR R4 QuestionnaireResponse to mock EMR.
    Simulates an ABDM-compliant hospital endpoint.
    """
    # ── Validate FHIR payload ──
    validation = validate_fhir_payload(req.fhir)
    if not validation["valid"]:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid FHIR payload: {'; '.join(validation['errors'])}"
        )

    # ── Generate case ID ──
    case_id = f"CASE-{uuid.uuid4().hex[:8].upper()}"
    timestamp = time.strftime("%Y-%m-%dT%H:%M:%S+05:30")

    # ── Determine department from triage ──
    specialty = "General Medicine"
    if req.triage:
        specialty = req.triage.get("specialty", "General Medicine")

    # ── Store submission ──
    submission = {
        "case_id": case_id,
        "session_id": req.sessionId,
        "fhir_payload": req.fhir,
        "triage_result": req.triage,
        "department": specialty,
        "timestamp": timestamp,
        "status": "accepted",
    }
    _submissions.append(submission)

    return EmrResponse(
        caseId=case_id,
        status="accepted",
        hospital="ABDM Gateway (Mock — Apollo Hospitals)",
        department=specialty,
        timestamp=timestamp,
        fhir_valid=True,
        message=f"FHIR QuestionnaireResponse accepted. Routed to {specialty} department. "
                f"Patient will receive confirmation via ABHA-linked contact.",
    )


@router.get("/emr/submissions")
async def list_submissions():
    """List all mock EMR submissions (for testing/demo)."""
    return {
        "count": len(_submissions),
        "submissions": [
            {
                "case_id": s["case_id"],
                "department": s["department"],
                "timestamp": s["timestamp"],
                "status": s["status"],
            }
            for s in _submissions
        ],
    }
