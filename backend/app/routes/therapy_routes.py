from fastapi import APIRouter
from app.services.therapy_service import TherapyService

router = APIRouter()
service = TherapyService()

@router.get("/suggestions")
def therapy(level: str):
    return service.get_suggestions(level)
