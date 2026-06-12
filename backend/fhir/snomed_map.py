"""
Synapse Health — Body Region to SNOMED CT Code Mapping
Maps frontend region IDs to standardized SNOMED CT clinical terminology.
"""

SNOMED_MAP: dict[str, dict] = {
    # Head & Neck
    "head":              {"code": "69536005",  "display": "Head structure"},
    "head-back":         {"code": "69536005",  "display": "Head structure"},
    "neck":              {"code": "45048000",  "display": "Neck structure"},
    "neck-back":         {"code": "45048000",  "display": "Neck structure"},

    # Chest
    "chest-left":        {"code": "51185008",  "display": "Thoracic structure (left)"},
    "chest-right":       {"code": "51185008",  "display": "Thoracic structure (right)"},

    # Abdomen
    "upper-abdomen":     {"code": "27947004",  "display": "Epigastric region structure"},
    "lower-abdomen":     {"code": "27033001",  "display": "Hypogastric region structure"},

    # Back
    "upper-back":        {"code": "77568009",  "display": "Back structure (upper)"},
    "lower-back":        {"code": "264072009", "display": "Lumbar spine structure"},

    # Shoulders
    "left-shoulder":     {"code": "91775009",  "display": "Left shoulder structure"},
    "right-shoulder":    {"code": "91774008",  "display": "Right shoulder structure"},
    "left-shoulder-back":  {"code": "91775009",  "display": "Left shoulder structure"},
    "right-shoulder-back": {"code": "91774008",  "display": "Right shoulder structure"},

    # Arms
    "left-arm":          {"code": "368208006", "display": "Left upper arm structure"},
    "right-arm":         {"code": "368209003", "display": "Right upper arm structure"},
    "left-arm-back":     {"code": "368208006", "display": "Left upper arm structure"},
    "right-arm-back":    {"code": "368209003", "display": "Right upper arm structure"},

    # Hip
    "left-hip":          {"code": "287679003", "display": "Left hip structure"},
    "right-hip":         {"code": "287579003", "display": "Right hip structure"},
    "buttocks":          {"code": "46862004",  "display": "Buttock structure"},

    # Legs
    "left-leg":          {"code": "61396006",  "display": "Left lower limb structure"},
    "right-leg":         {"code": "11207009",  "display": "Right lower limb structure"},
    "left-leg-back":     {"code": "61396006",  "display": "Left lower limb structure"},
    "right-leg-back":    {"code": "11207009",  "display": "Right lower limb structure"},
}


def get_snomed(region_id: str) -> dict:
    """Get SNOMED CT coding for a body region."""
    entry = SNOMED_MAP.get(region_id, {"code": "38266002", "display": "Entire body"})
    return {
        "system": "http://snomed.info/sct",
        "code": entry["code"],
        "display": entry["display"],
    }
