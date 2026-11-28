from pydantic import BaseSettings, AnyHttpUrl, Field, validator
from typing import List, Optional
from pathlib import Path
import os

class Settings(BaseSettings):
    # App
    PROJECT_NAME: str = "AI Mental Health Assistant"
    ENVIRONMENT: str = "development"  # production / staging / development
    DEBUG: bool = True

    # Server & CORS
    FRONTEND_ORIGINS: List[AnyHttpUrl] = Field(default_factory=lambda: ["http://localhost:3000"])
    API_PREFIX: str = "/api/v1"

    # Persistence
    MONGO_URI: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "mental_health_ai"

    # Security
    SECRET_KEY: str = Field(default="change-me-in-prod", description="JWT secret key")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    JWT_ALGORITHM: str = "HS256"

    # Google AI Studio / Gemini
    GOOGLE_API_KEY: Optional[str] = None

    # Model paths (override in env)
    EMOTION_MODEL_PATH: str = "app/models/cnn_emotion_model.pth"
    FUSION_MODEL_PATH: str = "app/models/fusion_model/fusion_model.pkl"

    # Logging
    LOG_DIR: str = "logs"
    LOG_LEVEL: str = "INFO"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        validate_assignment = True

    @validator("FRONTEND_ORIGINS", pre=True)
    def split_frontend_origins(cls, v):
        # Accept comma-separated string as env var
        if isinstance(v, str):
            return [s.strip() for s in v.split(",") if s.strip()]
        return v

    @validator("LOG_DIR", pre=True)
    def ensure_log_dir(cls, v):
        p = Path(v)
        if not p.exists():
            try:
                p.mkdir(parents=True, exist_ok=True)
            except Exception:
                pass
        return str(p)

# single settings instance pattern
def get_settings() -> Settings:
    return Settings()
