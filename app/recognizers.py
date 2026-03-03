"""
Custom Pattern Recognizers for Vietnamese entities

Provides pattern-based entity recognition for:
- Vietnamese ID Card (CMND): 9 digits
- Citizen ID (CCCD): 12 digits
- Legal Case ID: Format HS-YYYY-XXXXXX
- Vietnamese Phone Numbers: 0xxx, +84xxx
"""

import re
from typing import List, Optional
from presidio_analyzer.recognizer import PatternRecognizer


class VietnamesePhoneNumberRecognizer(PatternRecognizer):
    """
    Recognizer for Vietnamese phone numbers

    Patterns:
    - 0xxx (8-9 digits): 0901234567
    - +84xx (10-11 digits): +84901234567
    """

    def __init__(self):
        patterns = [
            # Vietnamese domestic numbers: 0 followed by 8-9 digits
            re.compile(r"(?:^|\s)0[0-9]{8,9}(?:\s|$|[^\d])"),
            # International format: +84 followed by 9-10 digits
            re.compile(r"\+84[0-9]{9,10}(?:\s|$|[^\d])"),
            # Alternative formats with hyphens or spaces
            re.compile(r"(?:^|\s)0\d{2}[\s-]?\d{4}[\s-]?\d{3}(?:\s|$)"),
        ]

        super().__init__(
            supported_entity="PHONE_NUMBER",
            patterns=patterns,
            name="Vietnamese Phone Number Recognizer"
        )


class CCCDRecognizer(PatternRecognizer):
    """
    Recognizer for Vietnamese Citizen ID Card (CCCD)

    Pattern: 12 digits
    Example: 123456789012
    """

    def __init__(self):
        patterns = [
            # 12 consecutive digits (CCCD)
            re.compile(r"\b\d{12}\b"),
        ]

        super().__init__(
            supported_entity="CCCD",
            patterns=patterns,
            name="Vietnamese CCCD Recognizer"
        )


class CMNDRecognizer(PatternRecognizer):
    """
    Recognizer for Vietnamese National ID (CMND)

    Pattern: 9 digits
    Example: 123456789
    """

    def __init__(self):
        patterns = [
            # 9 consecutive digits (CMND)
            re.compile(r"\b\d{9}\b"),
        ]

        super().__init__(
            supported_entity="CMND",
            patterns=patterns,
            name="Vietnamese CMND Recognizer"
        )


class LegalCaseIDRecognizer(PatternRecognizer):
    """
    Recognizer for Vietnamese Legal Case ID

    Pattern: HS-YYYY-XXXXXX
    Example: HS-2024-123456
    """

    def __init__(self):
        patterns = [
            # Legal case format: HS followed by year and case number
            re.compile(r"HS-\d{4}-\d{6}"),
        ]

        super().__init__(
            supported_entity="LEGAL_CASE_ID",
            patterns=patterns,
            name="Vietnamese Legal Case ID Recognizer"
        )


def get_vietnamese_recognizers() -> List[PatternRecognizer]:
    """
    Get all Vietnamese custom recognizers

    Returns:
        List of PatternRecognizer instances for Vietnamese entities
    """
    return [
        VietnamesePhoneNumberRecognizer(),
        CCCDRecognizer(),
        CMNDRecognizer(),
        LegalCaseIDRecognizer(),
    ]
