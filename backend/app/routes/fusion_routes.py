from fastapi import APIRouter
from app.services.fusion_service import FusionService

router = APIRouter()
service = FusionService()

@router.post("/")
def fusion_predict(payload: dict):
    return service.predict(payload)
