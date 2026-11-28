import logging
import logging.handlers
import sys
from typing import Optional
from .config import Settings, get_settings

_default_logger: Optional[logging.Logger] = None

def configure_logging(settings: Settings | None = None) -> logging.Logger:
    """
    Configure a root logger for the application.
    - Logs to console (stdout) with a human-friendly format.
    - Rotating file handler for persistent logs.
    """
    global _default_logger
    if _default_logger is not None:
        return _default_logger

    settings = settings or get_settings()

    logger = logging.getLogger(settings.PROJECT_NAME)
    logger.setLevel(getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO))

    # Avoid adding duplicate handlers if called multiple times
    if logger.handlers:
        _default_logger = logger
        return logger

    # Console handler (stream)
    ch = logging.StreamHandler(stream=sys.stdout)
    ch.setLevel(getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO))
    ch_formatter = logging.Formatter(
        "%(asctime)s — %(name)s — %(levelname)s — %(message)s", "%Y-%m-%d %H:%M:%S"
    )
    ch.setFormatter(ch_formatter)
    logger.addHandler(ch)

    # File handler (rotating)
    log_file = f"{settings.LOG_DIR}/app.log"
    fh = logging.handlers.TimedRotatingFileHandler(
        filename=log_file, when="midnight", backupCount=30, encoding="utf-8"
    )
    fh.setLevel(getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO))
    fh_formatter = logging.Formatter(
        "%(asctime)s %(levelname)s [%(name)s:%(lineno)d] %(message)s", "%Y-%m-%d %H:%M:%S"
    )
    fh.setFormatter(fh_formatter)
    logger.addHandler(fh)

    # Integrate uvicorn loggers (helpful during uvicorn run)
    logging.getLogger("uvicorn").handlers = logger.handlers
    logging.getLogger("uvicorn.access").handlers = logger.handlers
    logging.getLogger("uvicorn.error").handlers = logger.handlers

    # set propagate False to avoid duplicate logs in root logger
    logger.propagate = False

    _default_logger = logger
    return logger

def get_logger(name: str | None = None):
    settings = get_settings()
    root_logger = configure_logging(settings)
    if name:
        return root_logger.getChild(name)
    return root_logger
logger = get_logger()
