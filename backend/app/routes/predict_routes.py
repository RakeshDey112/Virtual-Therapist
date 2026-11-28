from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.prediction_service import PredictionService
from app.db.database import save_prediction_result, get_session

router = APIRouter()
service = PredictionService()

class PredictRequest(BaseModel):
    session_id: str
    tokens: List[Dict[str, Any]]

@router.post("/depression")
def predict_depression(req: PredictRequest):
    """
    Accepts 9 questionnaire responses with live emotion vectors,
    calculates classification scores with fusion model, saves, and returns prediction.
    """
    if not req.tokens:
        raise HTTPException(status_code=400, detail="Tokens list cannot be empty")
        
    result = service.predict_depression(req.tokens)
    
    # Save result to MongoDB
    save_prediction_result(req.session_id, result)
    
    return result

@router.get("/result/{session_id}")
def get_prediction_result(session_id: str):
    """
    Retrieves the diagnostic prediction result of a completed session.
    """
    session = get_session(session_id)
    if not session or "result" not in session:
        raise HTTPException(status_code=404, detail="No diagnostic result found for this session ID")
        
    return session["result"]
