from fastapi import APIRouter, UploadFile
from app.services.emotion_service import EmotionService

router = APIRouter()
service = EmotionService()

@router.post("/detect")
async def detect_emotion(image: UploadFile):
    return service.predict_emotion(await image.read())
