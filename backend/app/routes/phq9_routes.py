from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from app.db.database import get_session, update_session_answers

router = APIRouter()

PHQ9_QUESTIONS = [
    {"id": 1, "text": "Little interest or pleasure in doing things"},
    {"id": 2, "text": "Feeling down, depressed, or hopeless"},
    {"id": 3, "text": "Trouble falling or staying asleep, or sleeping too much"},
    {"id": 4, "text": "Feeling tired or having little energy"},
    {"id": 5, "text": "Poor appetite or overeating"},
    {"id": 6, "text": "Feeling bad about yourself - or that you are a failure or have let yourself or your family down"},
    {"id": 7, "text": "Trouble concentrating on things, such as reading the newspaper or watching television"},
    {"id": 8, "text": "Moving or speaking so slowly that other people could have noticed. Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual"},
    {"id": 9, "text": "Thoughts that you would be better off dead, or of hurting yourself in some way"}
]

class SubmitAnswerRequest(BaseModel):
    session_id: str
    question_id: int
    answer: int
    emotion_embedding: List[float] = []
    au_vector: List[float] = []
    emotions: Dict[str, float] = {}

@router.get("/questions")
def get_questions():
    """
    Returns the list of 9 PHQ-9 questions.
    """
    return PHQ9_QUESTIONS

@router.post("/answer")
def submit_answer(req: SubmitAnswerRequest):
    """
    Saves a questionnaire answer and associated emotion analysis.
    """
    dominant_emotion = "Neutral"
    if req.emotions:
        # Find emotion with highest score
        dominant_emotion = max(req.emotions, key=req.emotions.get)
        
    emotion_data = {
        "embedding": req.emotion_embedding,
        "au_vector": req.au_vector,
        "emotions": req.emotions,
        "dominant": dominant_emotion
    }
    
    update_session_answers(req.session_id, req.question_id, req.answer, emotion_data)
    return {"status": "success", "message": "Answer saved successfully"}

@router.get("/session/{session_id}")
def get_user_session(session_id: str):
    """
    Retrieves the current session progress and data.
    """
    session = get_session(session_id)
    if not session:
        return {
            "session_id": session_id,
            "answers": [],
            "tokens": [],
            "completed": False,
            "result": None
        }
    
    # Clean up MongoDB _id for JSON serialization
    if "_id" in session:
        session["_id"] = str(session["_id"])
        
    return session
