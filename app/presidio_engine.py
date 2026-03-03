"""
Presidio Engine for Vietnamese Data Detection and Anonymization

Core module that manages entity detection and anonymization using Microsoft Presidio
with custom recognizers for Vietnamese data types.
"""

from typing import Dict, List, Optional, Any
import logging
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig
from app.config import settings, OperatorType
from app.recognizers import get_vietnamese_recognizers
from app.logging_config import get_logger

logger = get_logger(__name__)


class PresidioEngine:
    """
    Main Presidio engine for analyzing and anonymizing text

    Supports Vietnamese entity detection with custom recognizers
    """

    def __init__(self, spacy_model: Optional[str] = None):
        """
        Initialize Presidio engine

        Args:
            spacy_model: Path to spacy model for NLP processing
        """
        self.spacy_model = spacy_model or settings.SPACY_MODEL

        try:
            # Initialize analyzer engine
            self.analyzer = AnalyzerEngine()

            # Register custom Vietnamese recognizers
            self._register_custom_recognizers()

            # Initialize anonymizer engine
            self.anonymizer = AnonymizerEngine()

            logger.info(
                "Presidio engine initialized successfully",
                extra={
                    "spacy_model": self.spacy_model,
                    "custom_recognizers": ["PHONE_NUMBER", "CCCD", "CMND", "LEGAL_CASE_ID"]
                }
            )
        except Exception as e:
            logger.error(
                "Failed to initialize Presidio engine",
                extra={"error": str(e)}
            )
            raise

    def _register_custom_recognizers(self) -> None:
        """Register custom recognizers for Vietnamese entities"""
        try:
            recognizers = get_vietnamese_recognizers()
            for recognizer in recognizers:
                self.analyzer.registry.add_recognizer(recognizer)

            logger.debug(
                "Custom Vietnamese recognizers registered",
                extra={"count": len(recognizers)}
            )
        except Exception as e:
            logger.error(
                "Failed to register custom recognizers",
                extra={"error": str(e)}
            )
            raise

    def analyze(
        self,
        text: str,
        entities: Optional[List[str]] = None,
        language: str = "vi",
        score_threshold: Optional[float] = None
    ) -> List[Dict[str, Any]]:
        """
        Analyze text for sensitive entities

        Args:
            text: Text to analyze
            entities: List of entity types to detect. Defaults to all enabled entities
            language: Language code (default: 'vi' for Vietnamese)
            score_threshold: Confidence threshold for entity detection

        Returns:
            List of detected entities with metadata
        """
        if not text:
            logger.warning("Empty text provided for analysis")
            return []

        if len(text) > settings.MAX_TEXT_LENGTH:
            logger.warning(
                "Text exceeds maximum length",
                extra={
                    "text_length": len(text),
                    "max_length": settings.MAX_TEXT_LENGTH
                }
            )
            text = text[:settings.MAX_TEXT_LENGTH]

        # Use all enabled entities if not specified
        if entities is None:
            entities = settings.ENABLED_ENTITIES

        # Use configured threshold if not provided
        if score_threshold is None:
            score_threshold = settings.CONFIDENCE_THRESHOLD

        try:
            # Analyze using presidio
            results = self.analyzer.analyze(
                text=text,
                entities=entities,
                language=language,
                score_threshold=score_threshold
            )

            # Convert to dict format
            analysis_results = [
                {
                    "entity": result.entity_type,
                    "start": result.start,
                    "end": result.end,
                    "score": result.score,
                    "text": text[result.start:result.end]
                }
                for result in results
            ]

            logger.info(
                "Text analysis completed",
                extra={
                    "text_length": len(text),
                    "entities_detected": len(analysis_results),
                    "entity_types": list(set(r["entity"] for r in analysis_results))
                }
            )

            return analysis_results

        except Exception as e:
            logger.error(
                "Error during text analysis",
                extra={"error": str(e)}
            )
            raise

    def anonymize(
        self,
        text: str,
        analyzed_entities: Optional[List[Dict[str, Any]]] = None,
        operators: Optional[Dict[str, str]] = None
    ) -> str:
        """
        Anonymize detected entities in text

        Args:
            text: Original text
            analyzed_entities: Pre-analyzed entities (if None, will analyze first)
            operators: Custom operators for specific entity types

        Returns:
            Anonymized text
        """
        if not text:
            logger.warning("Empty text provided for anonymization")
            return text

        try:
            # Analyze if not provided
            if analyzed_entities is None:
                analyzed_entities = self.analyze(text)

            if not analyzed_entities:
                logger.debug("No entities detected for anonymization")
                return text

            # Convert to presidio format
            from presidio_analyzer.recognizer_result import RecognizerResult

            results = [
                RecognizerResult(
                    entity_type=entity["entity"],
                    start=entity["start"],
                    end=entity["end"],
                    score=entity["score"]
                )
                for entity in analyzed_entities
            ]

            # Prepare operator configuration
            operators_config = self._prepare_operators(operators)

            # Anonymize
            anonymized_text = self.anonymizer.anonymize(
                text=text,
                analyzer_results=results,
                operators=operators_config
            )

            logger.info(
                "Text anonymization completed",
                extra={
                    "original_length": len(text),
                    "anonymized_length": len(anonymized_text.text),
                    "entities_anonymized": len(results)
                }
            )

            return anonymized_text.text

        except Exception as e:
            logger.error(
                "Error during text anonymization",
                extra={"error": str(e)}
            )
            raise

    def analyze_and_anonymize(
        self,
        text: str,
        entities: Optional[List[str]] = None,
        operators: Optional[Dict[str, str]] = None
    ) -> Dict[str, Any]:
        """
        Analyze and anonymize text in one operation

        Args:
            text: Text to process
            entities: Entity types to detect
            operators: Custom operators for specific entity types

        Returns:
            Dictionary with analysis results and anonymized text
        """
        # Analyze
        analysis_results = self.analyze(text, entities)

        # Anonymize
        anonymized_text = self.anonymize(text, analysis_results, operators)

        return {
            "original_text": text,
            "anonymized_text": anonymized_text,
            "entities": analysis_results,
            "entity_count": len(analysis_results)
        }

    def _prepare_operators(
        self,
        custom_operators: Optional[Dict[str, str]] = None
    ) -> Dict[str, OperatorConfig]:
        """
        Prepare operator configuration

        Args:
            custom_operators: Custom operator mappings

        Returns:
            Dictionary of OperatorConfig objects
        """
        operators = {}
        config = settings.OPERATOR_CONFIG

        # Create default config for all entities
        for entity in settings.ENABLED_ENTITIES:
            if entity in config:
                entity_config = config[entity]
                op_type = entity_config.get("type", "mask")

                if op_type == "replace":
                    operators[entity] = OperatorConfig(
                        "replace",
                        {
                            "new_value": entity_config.get("new_value", f"[{entity}]")
                        }
                    )
                elif op_type == "mask":
                    operators[entity] = OperatorConfig(
                        "mask",
                        {
                            "masking_char": entity_config.get("masking_char", "*"),
                            "chars_to_mask": entity_config.get("chars_to_mask"),
                            "from_end": entity_config.get("from_end", False)
                        }
                    )
                elif op_type == "hash":
                    operators[entity] = OperatorConfig(
                        "hash",
                        {
                            "hash_type": entity_config.get("hash_type", "sha256")
                        }
                    )
                else:
                    operators[entity] = OperatorConfig("redact", {})

        # Override with custom operators if provided
        if custom_operators:
            for entity, op_type in custom_operators.items():
                if op_type == "mask":
                    operators[entity] = OperatorConfig("mask", {"masking_char": "*"})
                elif op_type == "replace":
                    operators[entity] = OperatorConfig(
                        "replace",
                        {"new_value": f"[{entity}]"}
                    )
                elif op_type == "hash":
                    operators[entity] = OperatorConfig("hash", {})
                else:
                    operators[entity] = OperatorConfig("redact", {})

        return operators


# Global engine instance
_engine: Optional[PresidioEngine] = None


def get_engine() -> PresidioEngine:
    """Get or create global Presidio engine instance"""
    global _engine
    if _engine is None:
        _engine = PresidioEngine()
    return _engine


def reset_engine() -> None:
    """Reset global engine instance (useful for testing)"""
    global _engine
    _engine = None
