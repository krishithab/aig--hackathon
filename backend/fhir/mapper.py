"""
Synapse Health — FHIR R4 QuestionnaireResponse Mapper
Transforms triage session data into HL7 FHIR R4 compliant payloads.
"""

from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from .snomed_map import get_snomed

IST = timezone(timedelta(hours=5, minutes=30))

PAIN_LABELS = {
    "sharp": "Sharp / Stabbing",
    "dull": "Dull / Aching",
    "burning": "Burning / Tingling",
    "cramping": "Cramping / Squeezing",
    "throbbing": "Throbbing / Pulsating",
}

DURATION_LABELS = {
    "minutes": "Less than 30 minutes",
    "hours": "A few hours",
    "days": "2-7 days",
    "weeks": "Over a week",
}


def build_questionnaire_response(
    session_id: str,
    body_regions: List[str],
    pain_type: str,
    severity: int,
    duration: str,
    additional_notes: str = "",
) -> Dict[str, Any]:
    """
    Build a complete HL7 FHIR R4 QuestionnaireResponse resource.
    """
    now = datetime.now(IST).isoformat()

    # Build body region answers with SNOMED CT coding
    region_answers = []
    for region in body_regions:
        snomed = get_snomed(region)
        region_answers.append({"valueCoding": snomed})

    resource: Dict[str, Any] = {
        "resourceType": "QuestionnaireResponse",
        "id": f"qr-{session_id}",
        "status": "completed",
        "authored": now,
        "questionnaire": "Questionnaire/synapse-triage-v1",
        "subject": {
            "reference": "Patient/anonymous",
            "display": "Anonymous Patient",
        },
        "author": {
            "reference": "Device/synapse-ai-triage",
            "display": "Synapse AI Triage Engine",
        },
        "item": [
            {
                "linkId": "1.1",
                "text": "Location of discomfort",
                "answer": region_answers,
            },
            {
                "linkId": "1.2",
                "text": "Type of pain",
                "answer": [
                    {"valueString": PAIN_LABELS.get(pain_type, pain_type or "Not specified")}
                ],
            },
            {
                "linkId": "1.3",
                "text": "Severity (1-10)",
                "answer": [{"valueInteger": severity}],
            },
            {
                "linkId": "1.4",
                "text": "Duration of symptoms",
                "answer": [
                    {"valueString": DURATION_LABELS.get(duration, duration or "Not specified")}
                ],
            },
            {
                "linkId": "1.5",
                "text": "Additional notes",
                "answer": [
                    {"valueString": additional_notes if additional_notes else "None provided"}
                ],
            },
        ],
    }

    return resource


def validate_fhir_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Basic validation of a FHIR QuestionnaireResponse payload.
    Returns validation result with any errors found.
    """
    errors = []

    if payload.get("resourceType") != "QuestionnaireResponse":
        errors.append("resourceType must be 'QuestionnaireResponse'")

    if payload.get("status") not in ("in-progress", "completed", "amended", "stopped"):
        errors.append(f"Invalid status: {payload.get('status')}")

    if not payload.get("item"):
        errors.append("Missing 'item' array")

    items = payload.get("item", [])
    for i, item in enumerate(items):
        if not item.get("linkId"):
            errors.append(f"Item {i} missing linkId")
        if not item.get("text"):
            errors.append(f"Item {i} missing text")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "resource_type": payload.get("resourceType"),
        "item_count": len(items),
    }
