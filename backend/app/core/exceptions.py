from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi import status
from pydantic import ValidationError
from .logger import get_logger

logger = get_logger("core.exceptions")

class AppException(Exception):
    def __init__(self, message: str, status_code: int = status.HTTP_400_BAD_REQUEST, payload: dict | None = None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.payload = payload or {}

async def app_exception_handler(request: Request, exc: AppException):
    logger.error("AppException: %s path=%s", exc.message, request.url.path)
    body = {"error": exc.message, **exc.payload}
    return JSONResponse(status_code=exc.status_code, content=body)

async def validation_exception_handler(request: Request, exc: ValidationError):
    logger.warning("Validation error: %s path=%s", exc, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"error": "Validation Error", "details": exc.errors()},
    )

async def unhandled_exception_handler(request: Request, exc: Exception):
    logger.exception("Unhandled exception at %s: %s", request.url.path, exc)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"error": "Internal Server Error"},
    )
