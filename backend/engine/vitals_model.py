"""
Synapse Health — Vitals Assessment Clinical Model
Deterministic clinical evaluation of Blood Pressure and Blood Sugar
based on AHA (American Heart Association) and ADA (American Diabetes Association) guidelines.
"""

from typing import Dict, Any, Optional

def evaluate_bp(sys: int, dia: int, age: int, sex: str) -> Dict[str, Any]:
    """
    Evaluate Blood Pressure based on standard clinical guidelines.
    Returns the category, severity status, and a clinical recommendation.
    """
    # Note: AHA guidelines are generally age/sex agnostic for adult thresholds,
    # but we accept them for potential future pediatric/senior specific tuning.
    
    classification = "Normal"
    priority = "routine"
    hex_color = "#88d982" # green

    if sys > 180 or dia > 120:
        classification = "Hypertensive Crisis"
        priority = "urgent"
        hex_color = "#ba1a1a" # red
    elif sys >= 140 or dia >= 90:
        classification = "Hypertension Stage 2"
        priority = "high"
        hex_color = "#e05050" # light red
    elif sys >= 130 or dia >= 80:
        classification = "Hypertension Stage 1"
        priority = "moderate"
        hex_color = "#f0a030" # orange
    elif sys >= 120 and dia < 80:
        classification = "Elevated"
        priority = "routine"
        hex_color = "#f0e030" # yellow

    # Low BP (Hypotension) catch
    if sys < 90 or dia < 60:
        classification = "Hypotension"
        priority = "high"
        hex_color = "#90cdff" # blue

    return {
        "classification": classification,
        "priority": priority,
        "color": hex_color,
        "values": f"{sys}/{dia} mmHg"
    }

def evaluate_sugar(value: float, context: str) -> Dict[str, Any]:
    """
    Evaluate Blood Sugar (Glucose) based on ADA guidelines.
    Context: 'fasting' | 'post-prandial' | 'random' | 'hba1c'
    Returns category, severity, and recommendation.
    """
    classification = "Normal"
    priority = "routine"
    hex_color = "#88d982" # green

    # Convert mg/dL
    if context == "fasting":
        if value >= 126:
            classification = "Diabetes"
            priority = "high"
            hex_color = "#e05050"
        elif value >= 100:
            classification = "Prediabetes"
            priority = "moderate"
            hex_color = "#f0a030"
            
    elif context == "post-prandial" or context == "random":
        if value >= 200:
            classification = "Diabetes"
            priority = "high"
            hex_color = "#e05050"
        elif value >= 140 and context == "post-prandial":
            classification = "Prediabetes"
            priority = "moderate"
            hex_color = "#f0a030"

    # Hypoglycemia
    if value < 70:
        classification = "Hypoglycemia"
        priority = "urgent"
        hex_color = "#ba1a1a"

    return {
        "classification": classification,
        "priority": priority,
        "color": hex_color,
        "values": f"{value} mg/dL ({context})"
    }

def evaluate_vitals(
    age: int,
    sex: str,
    bp_sys: Optional[int] = None,
    bp_dia: Optional[int] = None,
    sugar_val: Optional[float] = None,
    sugar_context: Optional[str] = None
) -> Dict[str, Any]:
    """
    Process vitals array.
    """
    results = {}
    
    if bp_sys and bp_dia:
        results["blood_pressure"] = evaluate_bp(bp_sys, bp_dia, age, sex)
        
    if sugar_val and sugar_context:
        results["blood_sugar"] = evaluate_sugar(sugar_val, sugar_context)

    # General Risk Factor Tally
    risk_score = 0
    if results.get("blood_pressure", {}).get("priority") in ["high", "urgent"]:
        risk_score += 2
    elif results.get("blood_pressure", {}).get("priority") == "moderate":
        risk_score += 1
        
    if results.get("blood_sugar", {}).get("priority") in ["high", "urgent"]:
        risk_score += 2
    elif results.get("blood_sugar", {}).get("priority") == "moderate":
        risk_score += 1

    overall_status = "Healthy Range"
    if risk_score >= 3:
        overall_status = "High Clinical Risk"
    elif risk_score >= 1:
        overall_status = "Elevated Risk"

    return {
        "patient": {"age": age, "sex": sex},
        "assessments": results,
        "overall_status": overall_status,
        "risk_score": risk_score
    }
