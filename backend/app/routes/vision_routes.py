from fastapi import APIRouter, UploadFile
from app.services.vision_service import VisionService

router = APIRouter()
vision = VisionService()

@router.post("/analyze")
async def analyze(image: UploadFile):
    return await vision.describe_image(await image.read())
