from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional, Any
from app.services.chatbot_service import ChatbotService
from app.db.database import get_session

router = APIRouter()
service = ChatbotService()

class ChatRequest(BaseModel):
    session_id: str
    message: str
    depression_level: Optional[str] = "Mild"
    context: Optional[Dict[str, Any]] = None

@router.get("/greeting/{session_id}")
def get_greeting(session_id: str, depression_level: str = "Mild", severity_score: float = 0.0):
    """
    Generate an initial greeting message based on the user's diagnosed depression level.
    """
    greetings = {
        "None": "Hello! I'm here to chat with you. Your assessment shows you're doing well emotionally. Is there anything you'd like to discuss or explore?",
        "Mild": "Hi there. I noticed from your assessment that you might be experiencing some mild symptoms. I'm here to listen and support you. What's on your mind?",
        "Moderate": "Hello. I can see from your assessment that you may be going through a challenging time. I'm here to provide support and help you work through what you're feeling. Would you like to share what's been bothering you?",
        "Severe": "Hello, I'm really glad you're here. I can see from your assessment that you might be struggling right now. Please know that you're not alone, and I'm here to support you. Your wellbeing matters. Can you tell me a bit about how you're feeling?"
    }
    greeting_text = greetings.get(depression_level, greetings["Mild"])
    return {"greeting": greeting_text}

@router.post("/chat")
async def chat_with_therapist(req: ChatRequest):
    """
    Carry out a therapist chat turn.
    """
    if not req.message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
        
    return await service.chat(
        session_id=req.session_id,
        message=req.message,
        depression_level=req.depression_level,
        context=req.context
    )

@router.get("/history/{session_id}")
def get_chat_history(session_id: str):
    """
    Retrieves the chat message history for the given session.
    """
    session = get_session(session_id)
    if not session:
        return []
    return session.get("chat_history", [])

@router.get("/recommend/music")
def recommend_music():
    """
    Returns a list of calming, restorative music recommendations.
    """
    return {
        "recommendations": [
            {"title": "Weightless", "artist": "Marconi Union", "genre": "Ambient", "duration": "8:00"},
            {"title": "River Flows in You", "artist": "Yiruma", "genre": "Neo-Classical", "duration": "3:05"},
            {"title": "Gymnopédie No.1", "artist": "Erik Satie", "genre": "Classical", "duration": "3:10"},
            {"title": "Spiegel im Spiegel", "artist": "Arvo Pärt", "genre": "Minimalism", "duration": "9:30"},
            {"title": "Clair de Lune", "artist": "Claude Debussy", "genre": "Classical", "duration": "5:15"},
            {"title": "Adrift", "artist": "Tycho", "genre": "Electronic", "duration": "6:02"}
        ]
    }

@router.get("/recommend/meditation")
def recommend_meditation():
    """
    Returns a list of guided meditation scripts.
    """
    return {
        "scripts": [
            {
                "title": "5-Minute Breath Anchor",
                "duration": "5 minutes",
                "description": "A quick centering practice to anchor your attention on the breath.",
                "script": "Find a comfortable seated position. Gently close your eyes or soften your gaze.\n\nTake a deep breath in through your nose, feeling your lungs fill completely... and slow breath out through your mouth.\n\nNow, let your breath settle into its natural rhythm. Notice where you feel the sensation of breathing most prominently. Is it the cool air at the tip of your nostrils? The rise and fall of your chest? Or the expansion and contraction of your abdomen?\n\nAnchor your attention to that spot. Each time your mind wanders—which it naturally will—simply note that your mind has wandered, and gently, without judgment, bring your focus back to the physical sensation of the current breath.\n\nBreathing in, know you are breathing in. Breathing out, know you are breathing out. Just this one breath, right here, right now."
            },
            {
                "title": "Body Scan for Stress Release",
                "duration": "10 minutes",
                "description": "Release physical tension held in the body.",
                "script": "Sit comfortably or lie down. Let your hands rest easily beside you.\n\nDirect your focus down to your feet. Notice any sensations here: warmth, coolness, tingling, or pressure. Breathe into your feet, and as you breathe out, let them soften and sink deeper.\n\nMove your awareness up to your calves and thighs. Notice any tightness. Imagine sending your breath to these muscles, allowing them to release and let go with every exhale.\n\nBring your attention to your stomach, chest, and lower back. Gently release any holding. Feel the gentle motion of your breath in your torso.\n\nScan your shoulders, neck, and face. We often hold stress in our jaw and forehead. Let your shoulders drop. Unclench your teeth. Smooth the brow.\n\nExperience your entire body as a whole, resting in stillness and quiet. Let go of any remaining effort, and simply be."
            }
        ]
    }
