from fastapi import APIRouter
from pydantic import BaseModel
from app.services.chatbot_service import ChatbotService

router = APIRouter()
service = ChatbotService()

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
async def chat(req: ChatRequest):
    return await service.generate_response(req.message)
