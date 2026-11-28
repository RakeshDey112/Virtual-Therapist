from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.logger import configure_logging
from app.core.exceptions import (
    app_exception_handler,
    validation_exception_handler,
    unhandled_exception_handler,
)
from pydantic import ValidationError

# Routers
from app.routes.video_routes import router as video_router
from app.routes.phq9_routes import router as phq9_router
from app.routes.predict_routes import router as predict_router
from app.routes.therapist_routes import router as therapist_router
from app.routes.feedback_routes import router as feedback_router

# DB (optional autoload)
from app.db.database import init_db

# Initialize settings and logger before app creation
settings = get_settings()
logger = configure_logging(settings)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="AI Mental Health Assistant Backend (Emotion + PHQ9 + Fusion + Therapy + Chatbot)",
    version="1.0.0",
    debug=settings.DEBUG,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Exception handlers
app.add_exception_handler(Exception, unhandled_exception_handler)
app.add_exception_handler(ValidationError, validation_exception_handler)


# Add custom AppException only if you use it in services
# from app.core.exceptions import AppException, app_exception_handler
# app.add_exception_handler(AppException, app_exception_handler)


# Include routes
app.include_router(video_router, prefix=settings.API_PREFIX + "/video", tags=["Webcam Emotion Tracking"])
app.include_router(phq9_router, prefix=settings.API_PREFIX + "/phq9", tags=["PHQ-9 Questionnaire"])
app.include_router(predict_router, prefix=settings.API_PREFIX + "/predict", tags=["Depression Risk Prediction"])
app.include_router(therapist_router, prefix=settings.API_PREFIX + "/therapist", tags=["AI Virtual Therapist"])
app.include_router(feedback_router, prefix=settings.API_PREFIX + "/feedback", tags=["User Feedback"])


@app.on_event("startup")
async def startup_event():
    """
    Initialize the database, pre-load models, etc.
    """
    logger.info("Starting backend server...")
    init_db()
    logger.info("Database connected")
    logger.info("Environment: %s", settings.ENVIRONMENT)
    logger.info("Google Gemini API Key loaded: %s", "Yes" if settings.GOOGLE_API_KEY else "No")


@app.get("/", tags=["Health"])
async def root():
    """
    Root endpoint — useful for checking server status.
    """
    return {
        "status": "ok",
        "message": "AI Mental Health Assistant Backend Running",
        "environment": settings.ENVIRONMENT,
    }
