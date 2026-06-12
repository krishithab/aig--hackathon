"""
Synapse Health — Deterministic Rule Tree Engine
Fast, zero-latency triage for common medical presentations.
"""

from typing import Optional, Dict, Any

# ── Rule definitions ──
# Key: (primary_region_category, pain_type) → result
# Severity thresholds are handled separately for priority escalation
RULES: dict[tuple[str, str], dict] = {
    # Chest presentations
    ("chest", "sharp"):     {"specialty": "Cardiology", "base_priority": "urgent", "confidence": 0.92},
    ("chest", "burning"):   {"specialty": "Gastroenterology", "base_priority": "moderate", "confidence": 0.85},
    ("chest", "cramping"):  {"specialty": "Cardiology", "base_priority": "urgent", "confidence": 0.88},
    ("chest", "dull"):      {"specialty": "Pulmonology", "base_priority": "moderate", "confidence": 0.80},
    ("chest", "throbbing"): {"specialty": "Cardiology", "base_priority": "moderate", "confidence": 0.82},

    # Head presentations
    ("head", "sharp"):      {"specialty": "Neurology", "base_priority": "urgent", "confidence": 0.90},
    ("head", "dull"):       {"specialty": "General Medicine", "base_priority": "routine", "confidence": 0.85},
    ("head", "throbbing"):  {"specialty": "Neurology", "base_priority": "moderate", "confidence": 0.87},
    ("head", "burning"):    {"specialty": "Neurology", "base_priority": "moderate", "confidence": 0.78},

    # Abdomen presentations
    ("abdomen", "sharp"):    {"specialty": "Surgery", "base_priority": "urgent", "confidence": 0.86},
    ("abdomen", "dull"):     {"specialty": "Gastroenterology", "base_priority": "routine", "confidence": 0.88},
    ("abdomen", "cramping"): {"specialty": "Gastroenterology", "base_priority": "moderate", "confidence": 0.90},
    ("abdomen", "burning"):  {"specialty": "Gastroenterology", "base_priority": "moderate", "confidence": 0.84},

    # Back presentations
    ("back", "sharp"):      {"specialty": "Orthopedics", "base_priority": "moderate", "confidence": 0.85},
    ("back", "dull"):       {"specialty": "Orthopedics", "base_priority": "routine", "confidence": 0.88},
    ("back", "burning"):    {"specialty": "Neurology", "base_priority": "moderate", "confidence": 0.80},

    # Limb presentations
    ("arm", "sharp"):       {"specialty": "Orthopedics", "base_priority": "moderate", "confidence": 0.82},
    ("arm", "dull"):        {"specialty": "Orthopedics", "base_priority": "routine", "confidence": 0.85},
    ("arm", "burning"):     {"specialty": "Neurology", "base_priority": "moderate", "confidence": 0.78},
    ("leg", "sharp"):       {"specialty": "Orthopedics", "base_priority": "moderate", "confidence": 0.82},
    ("leg", "dull"):        {"specialty": "Orthopedics", "base_priority": "routine", "confidence": 0.85},
    ("leg", "burning"):     {"specialty": "Vascular Surgery", "base_priority": "moderate", "confidence": 0.76},

    # Neck
    ("neck", "sharp"):      {"specialty": "Orthopedics", "base_priority": "moderate", "confidence": 0.83},
    ("neck", "dull"):       {"specialty": "General Medicine", "base_priority": "routine", "confidence": 0.80},

    # Hip
    ("hip", "sharp"):       {"specialty": "Orthopedics", "base_priority": "moderate", "confidence": 0.84},
    ("hip", "dull"):        {"specialty": "Orthopedics", "base_priority": "routine", "confidence": 0.86},
}

# Map body region IDs to categories
REGION_CATEGORY: dict[str, str] = {
    "head": "head", "head-back": "head", "face": "head",
    "neck": "neck", "neck-back": "neck",
    "chest-left": "chest", "chest-right": "chest",
    "upper-abdomen": "abdomen", "lower-abdomen": "abdomen",
    "upper-back": "back", "lower-back": "back",
    "left-shoulder": "arm", "right-shoulder": "arm",
    "left-shoulder-back": "arm", "right-shoulder-back": "arm",
    "left-arm": "arm", "right-arm": "arm",
    "left-arm-back": "arm", "right-arm-back": "arm",
    "left-hip": "hip", "right-hip": "hip",
    "buttocks": "hip",
    "left-leg": "leg", "right-leg": "leg",
    "left-leg-back": "leg", "right-leg-back": "leg",
}


def _escalate_priority(base_priority: str, severity: int) -> str:
    """Escalate priority based on severity score."""
    if severity >= 8:
        return "urgent"
    if severity >= 5 and base_priority == "routine":
        return "moderate"
    return base_priority


def evaluate(
    body_regions: list[str],
    pain_type: str,
    severity: int,
    duration: str | None = None,
    additional_notes: str = "",
) -> Optional[Dict[str, Any]]:
    """
    Evaluate symptoms against the rule tree.
    Returns a triage result dict or None if no rule matches (→ LLM fallback).
    """
    if not body_regions or not pain_type:
        return None

    # Find the highest-priority matching rule
    best_match = None
    best_priority_rank = {"urgent": 0, "moderate": 1, "routine": 2}

    for region_id in body_regions:
        category = REGION_CATEGORY.get(region_id)
        if not category:
            continue

        rule_key = (category, pain_type)
        rule = RULES.get(rule_key)
        if not rule:
            continue

        priority = _escalate_priority(rule["base_priority"], severity)
        rank = best_priority_rank.get(priority, 2)

        if best_match is None or rank < best_priority_rank.get(best_match["priority"], 2):
            best_match = {
                "specialty": rule["specialty"],
                "priority": priority,
                "confidence": rule["confidence"],
                "matched_rule": f"{category}+{pain_type}",
                "engine": "rule_tree",
                "reasoning": (
                    f"Matched rule: {category} region with {pain_type} pain "
                    f"(severity {severity}/10, duration: {duration or 'unspecified'}). "
                    f"Base priority: {rule['base_priority']}, "
                    f"escalated to: {priority}."
                ),
            }

    # Duration-based adjustments
    if best_match and duration == "weeks" and best_match["priority"] == "routine":
        best_match["priority"] = "moderate"
        best_match["reasoning"] += " Priority elevated due to prolonged duration."

    return best_match
