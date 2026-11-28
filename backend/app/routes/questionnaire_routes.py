from fastapi import APIRouter
from app.services.questionnaire_service import QuestionnaireService

router = APIRouter()
service = QuestionnaireService()

@router.post("/score")
def score_phq(data: dict):
    return service.calculate_score(data["answers"])
