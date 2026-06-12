"""
Synapse Health — NER-based PII Scrubber (Regex Implementation)
Strips identifying data before any text reaches an external LLM.
"""

import re
from typing import Dict, List, Tuple

# ── Redaction patterns ──
PATTERNS: list[Tuple[str, str, re.Pattern]] = [
    # Indian identifiers
    ("AADHAAR", "[ID_REDACTED]", re.compile(r'\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b')),
    ("ABHA_ID", "[HEALTH_ID]", re.compile(r'\b\d{2}-\d{4}-\d{4}-\d{4}\b')),
    ("PAN", "[ID_REDACTED]", re.compile(r'\b[A-Z]{5}\d{4}[A-Z]\b')),

    # Contact info
    ("PHONE", "[PHONE]", re.compile(r'\b(?:\+91[\s-]?)?[6-9]\d{9}\b')),
    ("EMAIL", "[EMAIL]", re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b')),

    # Dates (DD/MM/YYYY, DD-MM-YYYY, etc.)
    ("DATE", "[DATE]", re.compile(r'\b\d{1,2}[/\-\.]\d{1,2}[/\-\.]\d{2,4}\b')),

    # PIN codes
    ("PINCODE", "[LOCATION]", re.compile(r'\b\d{6}\b')),
]

# Common Indian names (partial list for demo — production would use a larger NER model)
COMMON_TITLES = re.compile(
    r'\b(?:Mr|Mrs|Ms|Dr|Shri|Smt|Sri|Kumari|Thiru)\b\.?\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2}',
    re.IGNORECASE
)

# Location patterns (city/state names after prepositions)
LOCATION_PREPOSITIONS = re.compile(
    r'\b(?:from|in|at|near|lives?\s+in|resident\s+of|located\s+in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})',
    re.IGNORECASE
)


def scrub(text: str) -> Dict:
    """
    Remove PII from text before sending to external LLM.

    Returns:
        {
            "scrubbed_text": str,
            "redactions": [{"type": str, "original": str, "replacement": str}],
            "redaction_count": int
        }
    """
    if not text:
        return {"scrubbed_text": "", "redactions": [], "redaction_count": 0}

    redactions: List[Dict] = []
    scrubbed = text

    # Apply regex patterns
    for entity_type, replacement, pattern in PATTERNS:
        for match in pattern.finditer(scrubbed):
            redactions.append({
                "type": entity_type,
                "original": match.group(),
                "replacement": replacement,
            })
        scrubbed = pattern.sub(replacement, scrubbed)

    # Scrub name-like patterns (title + proper nouns)
    for match in COMMON_TITLES.finditer(scrubbed):
        redactions.append({
            "type": "PERSON",
            "original": match.group(),
            "replacement": "[PATIENT]",
        })
    scrubbed = COMMON_TITLES.sub("[PATIENT]", scrubbed)

    # Scrub locations following prepositions
    for match in LOCATION_PREPOSITIONS.finditer(scrubbed):
        location = match.group(1)
        redactions.append({
            "type": "LOCATION",
            "original": location,
            "replacement": "[LOCATION]",
        })
    # Replace just the captured group
    scrubbed = LOCATION_PREPOSITIONS.sub(
        lambda m: m.group().replace(m.group(1), "[LOCATION]"),
        scrubbed
    )

    return {
        "scrubbed_text": scrubbed,
        "redactions": redactions,
        "redaction_count": len(redactions),
    }
