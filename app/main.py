"""
FastAPI Application for Presidio Vietnamese Data Filter

Production-ready REST API for detecting and anonymizing sensitive data
"""

import time
from typing import Dict, List, Optional, Any
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import logging

from app.config import settings
from app.logging_config import setup_logging, get_logger
from app.presidio_engine import get_engine

# Setup logging
setup_logging()
logger = get_logger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title=settings.API_TITLE,
    version=settings.API_VERSION,
    description=settings.API_DESCRIPTION,
    debug=settings.DEBUG
)


# ==================== Pydantic Models ====================

class AnalyzeRequest(BaseModel):
    """Request model for text analysis"""

    text: str = Field(..., description="Text to analyze", min_length=1)
    entities: Optional[List[str]] = Field(
        default=None,
        description="Entity types to detect. Defaults to all enabled entities"
    )
    language: str = Field(
        default="vi",
        description="Language code (vi for Vietnamese)"
    )
    score_threshold: Optional[float] = Field(
        default=None,
        ge=0.0,
        le=1.0,
        description="Confidence threshold for entity detection (0-1)"
    )

    class Config:
        example = {
            "text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567",
            "entities": ["PERSON", "CCCD", "PHONE_NUMBER"],
            "language": "vi",
            "score_threshold": 0.5
        }


class Entity(BaseModel):
    """Detected entity"""

    entity: str = Field(..., description="Entity type")
    text: str = Field(..., description="Detected text")
    start: int = Field(..., description="Start position")
    end: int = Field(..., description="End position")
    score: float = Field(..., ge=0.0, le=1.0, description="Confidence score")


class AnalyzeResponse(BaseModel):
    """Response model for text analysis"""

    text: str = Field(..., description="Original text")
    entities: List[Entity] = Field(..., description="Detected entities")
    entity_count: int = Field(..., description="Number of detected entities")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")


class AnonymizeRequest(BaseModel):
    """Request model for text anonymization"""

    text: str = Field(..., description="Text to anonymize", min_length=1)
    entities: Optional[List[str]] = Field(
        default=None,
        description="Entity types to anonymize. Defaults to all enabled entities"
    )
    operators: Optional[Dict[str, str]] = Field(
        default=None,
        description="Custom operators for specific entities (mask/replace/hash/redact)"
    )
    language: str = Field(
        default="vi",
        description="Language code (vi for Vietnamese)"
    )

    class Config:
        example = {
            "text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567",
            "entities": ["PERSON", "CCCD", "PHONE_NUMBER"],
            "operators": {
                "PERSON": "replace",
                "CCCD": "mask",
                "PHONE_NUMBER": "mask"
            }
        }


class AnonymizeResponse(BaseModel):
    """Response model for text anonymization"""

    original_text: str = Field(..., description="Original text")
    anonymized_text: str = Field(..., description="Anonymized text")
    entities_detected: int = Field(..., description="Number of entities detected")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")


class HealthResponse(BaseModel):
    """Health check response"""

    status: str = Field(..., description="Status")
    version: str = Field(..., description="API version")
    uptime_seconds: float = Field(..., description="Server uptime in seconds")


# Global start time for uptime calculation
start_time = time.time()


# ==================== Middleware ====================

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    """Add processing time header to all responses"""
    start_time_req = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time_req
    response.headers["X-Process-Time"] = str(process_time)
    return response


# ==================== Exception Handlers ====================

@app.exception_handler(ValueError)
async def value_error_exception_handler(request: Request, exc: ValueError):
    """Handle validation errors"""
    logger.warning(
        "Validation error",
        extra={"error": str(exc), "path": request.url.path}
    )
    return JSONResponse(
        status_code=400,
        content={"detail": str(exc)},
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle unexpected errors"""
    logger.error(
        "Unexpected error",
        extra={"error": str(exc), "path": request.url.path}
    )
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )


# ==================== API Endpoints ====================

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """
    Health check endpoint

    Returns:
        Health status and server information
    """
    uptime = time.time() - start_time

    logger.debug("Health check requested")

    return HealthResponse(
        status="healthy",
        version=settings.API_VERSION,
        uptime_seconds=uptime
    )


@app.post("/analyze", response_model=AnalyzeResponse, tags=["Analysis"])
async def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    """
    Analyze text for sensitive entities

    Args:
        request: AnalyzeRequest with text and optional filters

    Returns:
        AnalyzeResponse with detected entities

    Raises:
        HTTPException: If text is too long or analysis fails
    """
    if len(request.text) > settings.MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text exceeds maximum length of {settings.MAX_TEXT_LENGTH} characters"
        )

    start_time_req = time.time()

    try:
        logger.info(
            "Analyze request received",
            extra={
                "text_length": len(request.text),
                "entities": request.entities,
                "language": request.language
            }
        )

        # Get engine and analyze
        engine = get_engine()
        entities = engine.analyze(
            text=request.text,
            entities=request.entities,
            language=request.language,
            score_threshold=request.score_threshold
        )

        processing_time = (time.time() - start_time_req) * 1000

        logger.info(
            "Analysis completed successfully",
            extra={
                "entities_detected": len(entities),
                "processing_time_ms": processing_time
            }
        )

        return AnalyzeResponse(
            text=request.text,
            entities=[Entity(**entity) for entity in entities],
            entity_count=len(entities),
            processing_time_ms=processing_time
        )

    except Exception as e:
        logger.error(
            "Analysis failed",
            extra={"error": str(e)}
        )
        raise HTTPException(
            status_code=500,
            detail="Analysis failed: " + str(e)
        )


@app.post("/anonymize", response_model=AnonymizeResponse, tags=["Anonymization"])
async def anonymize(request: AnonymizeRequest) -> AnonymizeResponse:
    """
    Anonymize sensitive entities in text

    Args:
        request: AnonymizeRequest with text and optional filters

    Returns:
        AnonymizeResponse with anonymized text

    Raises:
        HTTPException: If text is too long or anonymization fails
    """
    if len(request.text) > settings.MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text exceeds maximum length of {settings.MAX_TEXT_LENGTH} characters"
        )

    start_time_req = time.time()

    try:
        logger.info(
            "Anonymize request received",
            extra={
                "text_length": len(request.text),
                "entities": request.entities,
                "operators": request.operators
            }
        )

        # Get engine
        engine = get_engine()

        # Analyze and anonymize
        result = engine.analyze_and_anonymize(
            text=request.text,
            entities=request.entities,
            operators=request.operators
        )

        processing_time = (time.time() - start_time_req) * 1000

        logger.info(
            "Anonymization completed successfully",
            extra={
                "entities_detected": result["entity_count"],
                "processing_time_ms": processing_time
            }
        )

        return AnonymizeResponse(
            original_text=result["original_text"],
            anonymized_text=result["anonymized_text"],
            entities_detected=result["entity_count"],
            processing_time_ms=processing_time
        )

    except Exception as e:
        logger.error(
            "Anonymization failed",
            extra={"error": str(e)}
        )
        raise HTTPException(
            status_code=500,
            detail="Anonymization failed: " + str(e)
        )


@app.get("/config", tags=["Configuration"])
async def get_config() -> Dict[str, Any]:
    """
    Get current configuration

    Returns:
        Configuration details
    """
    logger.debug("Configuration requested")

    return {
        "api_title": settings.API_TITLE,
        "api_version": settings.API_VERSION,
        "enabled_entities": settings.ENABLED_ENTITIES,
        "spacy_model": settings.SPACY_MODEL,
        "confidence_threshold": settings.CONFIDENCE_THRESHOLD,
        "max_text_length": settings.MAX_TEXT_LENGTH,
        "default_operator": settings.DEFAULT_OPERATOR.value
    }


# ==================== Startup and Shutdown Events ====================

@app.on_event("startup")
async def startup_event():
    """Initialize resources on startup"""
    logger.info(
        "Application starting",
        extra={
            "api_title": settings.API_TITLE,
            "api_version": settings.API_VERSION,
            "debug": settings.DEBUG
        }
    )

    try:
        # Initialize engine
        _ = get_engine()
        logger.info("Presidio engine initialized successfully")
    except Exception as e:
        logger.error(
            "Failed to initialize Presidio engine",
            extra={"error": str(e)}
        )
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup resources on shutdown"""
    logger.info("Application shutting down")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host=settings.HOST,
        port=settings.PORT,
        log_level=settings.LOG_LEVEL.lower()
    )
