from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from ..engine.vitals_model import evaluate_vitals
from ..session.manager import update_session

router = APIRouter()

class VitalsRequest(BaseModel):
    sessionId: str
    age: int
    sex: str
    bp_sys: Optional[int] = None
    bp_dia: Optional[int] = None
    sugar_val: Optional[float] = None
    sugar_context: Optional[str] = None # 'fasting', 'post-prandial', 'random'

@router.post("/vitals")
async def evaluate_vitals_route(req: VitalsRequest):
    """
    Evaluate user vitals and append to session.
    """
    # Evaluate
    result = evaluate_vitals(
        age=req.age,
        sex=req.sex,
        bp_sys=req.bp_sys,
        bp_dia=req.bp_dia,
        sugar_val=req.sugar_val,
        sugar_context=req.sugar_context
    )
    
    # Store in session (partial update)
    # The frontend will map this to the summary correctly
    update_session(req.sessionId, {
        "vitals_eval": result
    })
    
    return result
