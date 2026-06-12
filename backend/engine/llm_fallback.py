"""
Synapse Health — LLM Fallback Triage Engine
Handles ambiguous, multi-system, or conversational symptom descriptions
that the rule tree cannot resolve.
"""

from typing import Dict, Any, Optional
from .ner_scrubber import scrub

# ── Mock LLM response generator ──
# In production, replace _call_llm() with actual OpenAI/Gemini API call

KEYWORD_SPECIALTY_MAP = {
    "heart": "Cardiology", "cardiac": "Cardiology", "palpitation": "Cardiology",
    "breath": "Pulmonology", "cough": "Pulmonology", "wheez": "Pulmonology",
    "stomach": "Gastroenterology", "nausea": "Gastroenterology", "vomit": "Gastroenterology",
    "digest": "Gastroenterology", "acid": "Gastroenterology",
    "headache": "Neurology", "migraine": "Neurology", "dizz": "Neurology",
    "numb": "Neurology", "seizure": "Neurology", "faint": "Neurology",
    "bone": "Orthopedics", "joint": "Orthopedics", "fracture": "Orthopedics",
    "sprain": "Orthopedics", "muscle": "Orthopedics",
    "skin": "Dermatology", "rash": "Dermatology", "itch": "Dermatology",
    "eye": "Ophthalmology", "vision": "Ophthalmology",
    "ear": "ENT", "throat": "ENT", "sinus": "ENT",
    "urin": "Urology", "kidney": "Nephrology",
    "fever": "General Medicine", "cold": "General Medicine", "flu": "General Medicine",
    "anxiety": "Psychiatry", "depress": "Psychiatry", "sleep": "Psychiatry",
    "pregnan": "Obstetrics", "menstr": "Gynecology",
    "diabet": "Endocrinology", "thyroid": "Endocrinology",
    "allerg": "Immunology",
}


def _build_prompt(symptoms: Dict[str, Any]) -> str:
    """Build a structured prompt for the LLM."""
    return f"""You are a medical triage assistant. Based on the following patient symptoms,
determine the most appropriate medical specialty for referral and the urgency level.

Patient Symptoms:
- Body regions affected: {', '.join(symptoms.get('bodyRegions', []))}
- Type of pain: {symptoms.get('painType', 'unspecified')}
- Severity (1-10): {symptoms.get('severity', 'unspecified')}
- Duration: {symptoms.get('duration', 'unspecified')}
- Additional notes: {symptoms.get('additionalNotes', 'none')}

Respond with:
1. Recommended specialty
2. Priority level (urgent/moderate/routine)
3. Confidence score (0-1)
4. Brief clinical reasoning
"""


def _call_llm_mock(scrubbed_text: str, symptoms: Dict) -> Dict[str, Any]:
    """
    Mock LLM call using keyword matching.
    Replace this with actual API call in production.
    """
    combined_text = (
        scrubbed_text + " " +
        " ".join(symptoms.get("bodyRegions", [])) + " " +
        (symptoms.get("painType") or "") + " " +
        (symptoms.get("additionalNotes") or "")
    ).lower()

    # Find best matching specialty via keywords
    specialty = "General Medicine"
    for keyword, spec in KEYWORD_SPECIALTY_MAP.items():
        if keyword in combined_text:
            specialty = spec
            break

    severity = symptoms.get("severity", 5)
    priority = "urgent" if severity >= 8 else "moderate" if severity >= 5 else "routine"

    return {
        "specialty": specialty,
        "priority": priority,
        "confidence": 0.75,
        "engine": "llm_fallback_mock",
        "reasoning": (
            f"Rule tree could not determine a match. LLM analysis suggests {specialty} "
            f"based on symptom description. Priority set to {priority} based on "
            f"severity score of {severity}/10."
        ),
    }


def evaluate(symptoms: Dict[str, Any]) -> Dict[str, Any]:
    """
    Run LLM-based triage on ambiguous symptoms.
    NER scrubbing is applied BEFORE any text leaves the server.
    """
    # Step 1: Build text to analyze
    notes = symptoms.get("additionalNotes", "")
    prompt_text = _build_prompt(symptoms)

    # Step 2: Scrub PII from all text
    scrub_result = scrub(notes)
    scrubbed_notes = scrub_result["scrubbed_text"]

    # Step 3: Call LLM (mock for now)
    result = _call_llm_mock(scrubbed_notes, symptoms)

    # Attach scrubbing metadata
    result["ner_scrub"] = {
        "redaction_count": scrub_result["redaction_count"],
        "scrubbed": scrub_result["redaction_count"] > 0,
    }

    return result
