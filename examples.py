"""
Example usage of Presidio Vietnamese Data Filter

This module demonstrates how to use the Presidio engine directly in Python
without the HTTP API.
"""

from app.presidio_engine import get_engine


def example_basic_analysis():
    """Example 1: Basic text analysis"""
    print("\n" + "="*70)
    print("EXAMPLE 1: Basic Text Analysis")
    print("="*70 + "\n")

    engine = get_engine()

    text = "Tôi là Nguyễn Văn A, số CCCD: 123456789012"
    print(f"Input: {text}\n")

    # Analyze
    entities = engine.analyze(text)

    print(f"Detected {len(entities)} entities:\n")
    for entity in entities:
        print(f"  Entity: {entity['entity']}")
        print(f"  Text: {entity['text']}")
        print(f"  Position: {entity['start']}-{entity['end']}")
        print(f"  Score: {entity['score']:.2f}")
        print()


def example_phone_detection():
    """Example 2: Vietnamese phone number detection"""
    print("\n" + "="*70)
    print("EXAMPLE 2: Phone Number Detection")
    print("="*70 + "\n")

    engine = get_engine()

    texts = [
        "Liên hệ tôi tại 0901234567",
        "Số điện thoại quốc tế: +84901234567",
        "Hotline: 0243456789"
    ]

    for text in texts:
        print(f"Input: {text}")
        entities = engine.analyze(text, entities=["PHONE_NUMBER"])
        if entities:
            for e in entities:
                print(f"  Found: {e['text']}")
        else:
            print("  No phone numbers found")
        print()


def example_anonymize():
    """Example 3: Text anonymization"""
    print("\n" + "="*70)
    print("EXAMPLE 3: Text Anonymization")
    print("="*70 + "\n")

    engine = get_engine()

    text = "Nguyễn Văn A có CCCD: 123456789012 và số điện thoại: 0901234567"
    print(f"Original: {text}\n")

    # Anonymize with default operators
    anonymized = engine.anonymize(text)
    print(f"Anonymized (default): {anonymized}\n")

    # Analyze and anonymize with custom operators
    result = engine.analyze_and_anonymize(
        text=text,
        operators={
            "PERSON": "replace",
            "CCCD": "mask",
            "PHONE_NUMBER": "hash"
        }
    )
    print(f"Anonymized (custom operators): {result['anonymized_text']}\n")
    print(f"Entities detected: {result['entity_count']}")


def example_id_detection():
    """Example 4: Vietnamese ID detection (CCCD, CMND)"""
    print("\n" + "="*70)
    print("EXAMPLE 4: Vietnamese ID Detection")
    print("="*70 + "\n")

    engine = get_engine()

    text = "CCCD: 123456789012, CMND cũ: 123456789"
    print(f"Input: {text}\n")

    # Analyze
    entities = engine.analyze(text)

    print(f"Detected {len(entities)} entities:\n")
    for entity in entities:
        print(f"  {entity['entity']}: {entity['text']}")


def example_legal_case_detection():
    """Example 5: Legal case ID detection"""
    print("\n" + "="*70)
    print("EXAMPLE 5: Legal Case ID Detection")
    print("="*70 + "\n")

    engine = get_engine()

    text = "Vụ án HS-2024-123456 đã được xử lý"
    print(f"Input: {text}\n")

    # Analyze
    entities = engine.analyze(
        text,
        entities=["LEGAL_CASE_ID"]
    )

    if entities:
        for entity in entities:
            print(f"Found legal case: {entity['text']}")
    else:
        print("No legal case IDs found")


def example_email_detection():
    """Example 6: Email address detection"""
    print("\n" + "="*70)
    print("EXAMPLE 6: Email Address Detection")
    print("="*70 + "\n")

    engine = get_engine()

    text = "Liên hệ: nguyenvana@example.com hoặc a.nguyen@company.vn"
    print(f"Input: {text}\n")

    # Analyze
    entities = engine.analyze(
        text,
        entities=["EMAIL_ADDRESS"]
    )

    print(f"Found {len(entities)} email addresses:\n")
    for entity in entities:
        print(f"  {entity['text']}")


def example_selective_anonymization():
    """Example 7: Selective anonymization (only specific entity types)"""
    print("\n" + "="*70)
    print("EXAMPLE 7: Selective Anonymization")
    print("="*70 + "\n")

    engine = get_engine()

    text = (
        "Nguyễn Văn A (CCCD: 123456789012) "
        "điện thoại: 0901234567 "
        "email: a@example.com"
    )
    print(f"Original: {text}\n")

    # Anonymize only PERSON and PHONE_NUMBER
    result = engine.analyze_and_anonymize(
        text=text,
        entities=["PERSON", "PHONE_NUMBER"],
        operators={
            "PERSON": "replace",
            "PHONE_NUMBER": "mask"
        }
    )

    print(f"Anonymized (only PERSON & PHONE): {result['anonymized_text']}")
    print(f"Note: CCCD and EMAIL remain visible\n")


def example_comprehensive():
    """Example 8: Comprehensive example with all entity types"""
    print("\n" + "="*70)
    print("EXAMPLE 8: Comprehensive - All Entity Types")
    print("="*70 + "\n")

    engine = get_engine()

    text = (
        "Thông tin khách hàng: Nguyễn Thị B\n"
        "CCCD: 987654321098\n"
        "CMND: 987654321\n"
        "Điện thoại: +84912345678\n"
        "Email: b.nguyen@company.com\n"
        "Vụ án: HS-2023-654321"
    )

    print(f"Original:\n{text}\n")

    # Analyze all entities
    print("Analysis Results:")
    print("-" * 70)

    entities = engine.analyze(text)

    # Group by entity type
    entities_by_type = {}
    for entity in entities:
        entity_type = entity['entity']
        if entity_type not in entities_by_type:
            entities_by_type[entity_type] = []
        entities_by_type[entity_type].append(entity)

    for entity_type, entity_list in sorted(entities_by_type.items()):
        print(f"\n{entity_type}:")
        for entity in entity_list:
            print(f"  {entity['text']} (score: {entity['score']:.2f})")

    # Anonymize
    print("\n" + "-" * 70)
    print("Anonymization Results:")
    print("-" * 70)

    result = engine.analyze_and_anonymize(
        text=text,
        operators={
            "PERSON": "replace",
            "EMAIL_ADDRESS": "mask",
            "PHONE_NUMBER": "mask",
            "CCCD": "hash",
            "CMND": "mask",
            "LEGAL_CASE_ID": "replace"
        }
    )

    print(f"\nAnonymized:\n{result['anonymized_text']}")


def main():
    """Run all examples"""
    print("\n" + "="*70)
    print("PRESIDIO VIETNAMESE DATA FILTER - USAGE EXAMPLES")
    print("="*70)

    try:
        example_basic_analysis()
        example_phone_detection()
        example_id_detection()
        example_email_detection()
        example_legal_case_detection()
        example_anonymize()
        example_selective_anonymization()
        example_comprehensive()

        print("\n" + "="*70)
        print("All examples completed successfully!")
        print("="*70 + "\n")

    except Exception as e:
        print(f"\n❌ Error running examples: {e}")
        print("\nMake sure you have:")
        print("  1. Installed all dependencies: pip install -r requirements.txt")
        print("  2. Downloaded spaCy model: python -m spacy download vi_core_news_lg")


if __name__ == "__main__":
    main()
