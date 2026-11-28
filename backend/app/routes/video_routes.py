from fastapi import APIRouter
from pydantic import BaseModel
from app.services.emotion_service import EmotionService

router = APIRouter()
service = EmotionService()

class VideoFrameRequest(BaseModel):
    session_id: str
    question_id: int
    image_data: str

@router.post("/frame")
async def process_frame(req: VideoFrameRequest):
    """
    Accepts a base64 encoded video frame, decodes it, predicts the emotion,
    and returns emotion analysis, embeddings, and Action Unit (AU) vectors.
    """
    return service.predict_emotion_base64(req.image_data)
