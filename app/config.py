"""
Configuration module for Presidio Vietnamese Data Filter

Handles all configuration settings including:
- Entity types to detect
- Anonymizer operators
- Model paths
- API settings
"""

from typing import Dict, List, Optional
from pydantic_settings import BaseSettings
from enum import Enum


class OperatorType(str, Enum):
    """Operators for anonymization"""
    MASK = "mask"
    REPLACE = "replace"
    HASH = "hash"
    REDACT = "redact"


class Settings(BaseSettings):
    """Application configuration"""

    # API Settings
    API_TITLE: str = "Presidio Vietnamese Data Filter"
    API_VERSION: str = "1.0.0"
    API_DESCRIPTION: str = "Detect and anonymize sensitive Vietnamese data using Microsoft Presidio"
    DEBUG: bool = False
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FORMAT: str = "json"  # json or text

    # Presidio Models
    SPACY_MODEL: str = "vi_core_news_lg"

    # Default entity configuration
    ENABLED_ENTITIES: List[str] = [
        "PERSON",
        "EMAIL_ADDRESS",
        "PHONE_NUMBER",
        "CCCD",
        "CMND",
        "LEGAL_CASE_ID"
    ]

    # Default anonymizer operators
    DEFAULT_OPERATOR: OperatorType = OperatorType.MASK

    # Operator configurations
    OPERATOR_CONFIG: Dict[str, Dict] = {
        "PERSON": {
            "type": "replace",
            "new_value": "[NGƯỜI]"
        },
        "EMAIL_ADDRESS": {
            "type": "mask",
            "masking_char": "*"
        },
        "PHONE_NUMBER": {
            "type": "mask",
            "masking_char": "*"
        },
        "CCCD": {
            "type": "hash",
            "hash_type": "sha256"
        },
        "CMND": {
            "type": "mask",
            "masking_char": "X"
        },
        "LEGAL_CASE_ID": {
            "type": "replace",
            "new_value": "[CASE_ID]"
        }
    }

    # Confidence threshold for entity detection
    CONFIDENCE_THRESHOLD: float = 0.5

    # Pattern recognizer configurations
    PHONE_PATTERN: str = r"(?:\+84|0)[0-9]{8,9}(?![\d])"
    CCCD_PATTERN: str = r"\b\d{12}\b"  # 12 digits
    CMND_PATTERN: str = r"\b\d{9}\b"   # 9 digits
    LEGAL_CASE_ID_PATTERN: str = r"HS-\d{4}-\d{6}"

    # Timeouts and limits
    REQUEST_TIMEOUT: int = 30
    MAX_TEXT_LENGTH: int = 100000

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


# Global settings instance
settings = Settings()
