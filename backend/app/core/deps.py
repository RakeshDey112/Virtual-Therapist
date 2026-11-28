from typing import Generator
from .config import get_settings, Settings
from .logger import get_logger
from ..db import database as db_module

# Dependency providers used across routers/services

def get_settings_dep() -> Settings:
    return get_settings()

def get_logger_dep(name: str = None):
    return get_logger(name)

def get_db() -> Generator:
    """
    Simple DB dependency that yields a DB client/handle.
    Adapt this to use async DB (motor) if needed.
    """
    db = db_module.db
    try:
        yield db
    finally:
        # For motor/async clients you'd close session here if necessary
        pass
