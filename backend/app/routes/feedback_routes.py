from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db.database import save_feedback

router = APIRouter()

class FeedbackRequest(BaseModel):
    session_id: str
    rating: int
    feedback_text: str = ""
    helpful: bool = True

@router.post("/submit")
def submit_feedback(req: FeedbackRequest):
    """
    Saves user experience ratings and comments for a session.
    """
    if req.rating < 1 or req.rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")
        
    save_feedback(
        session_id=req.session_id,
        rating=req.rating,
        feedback_text=req.feedback_text,
        helpful=req.helpful
    )
    return {"status": "success", "message": "Feedback submitted successfully"}
