from fastapi import APIRouter, UploadFile
from app.services.voice_service import VoiceService

router = APIRouter()
service = VoiceService()

@router.post("/stt")
async def stt(audio: UploadFile):
    return await service.speech_to_text(await audio.read())

@router.post("/tts")
async def tts(payload: dict):
    return await service.text_to_speech(payload["text"])
