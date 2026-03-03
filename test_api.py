#!/usr/bin/env python
"""
Test script for Presidio Vietnamese Data Filter API

This script demonstrates how to use the API and test various endpoints
"""

import requests
import json
from typing import Dict, Any
import sys
import time

# Configuration
BASE_URL = "http://localhost:8000"
TIMEOUT = 30

# Test data
TEST_DATA = {
    "simple": "Tôi là Nguyễn Văn A",
    "with_ids": "CCCD: 123456789012, CMND: 123456789",
    "with_phone": "Điện thoại: 0901234567 hoặc +84901234567",
    "with_email": "Email: nguyenvana@example.com",
    "comprehensive": (
        "Đây là thông tin của Nguyễn Văn A. "
        "CCCD: 123456789012, CMND: 123456789, "
        "Điện thoại: 0901234567, Email: a@example.com, "
        "ID vụ án: HS-2024-123456"
    )
}


def print_section(title: str) -> None:
    """Print a section header"""
    print(f"\n{'='*70}")
    print(f" {title}")
    print(f"{'='*70}\n")


def print_response(response: requests.Response) -> None:
    """Pretty print response"""
    try:
        data = response.json()
        print(json.dumps(data, indent=2, ensure_ascii=False))
    except:
        print(response.text)


def test_health() -> bool:
    """Test health check endpoint"""
    print_section("1. HEALTH CHECK")

    try:
        response = requests.get(
            f"{BASE_URL}/health",
            timeout=TIMEOUT
        )
        print(f"Status Code: {response.status_code}")
        print_response(response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_config() -> bool:
    """Test configuration endpoint"""
    print_section("2. GET CONFIGURATION")

    try:
        response = requests.get(
            f"{BASE_URL}/config",
            timeout=TIMEOUT
        )
        print(f"Status Code: {response.status_code}")
        print_response(response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_analyze(text: str, name: str) -> bool:
    """Test analyze endpoint"""
    print_section(f"3. ANALYZE - {name}")
    print(f"Input: {text}\n")

    try:
        payload = {
            "text": text,
            "language": "vi",
            "score_threshold": 0.5
        }

        response = requests.post(
            f"{BASE_URL}/analyze",
            json=payload,
            timeout=TIMEOUT
        )
        print(f"Status Code: {response.status_code}")
        print_response(response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_anonymize(text: str, name: str, operators: Dict[str, str] = None) -> bool:
    """Test anonymize endpoint"""
    print_section(f"4. ANONYMIZE - {name}")
    print(f"Input: {text}\n")

    try:
        payload = {
            "text": text,
            "language": "vi"
        }

        if operators:
            payload["operators"] = operators

        response = requests.post(
            f"{BASE_URL}/anonymize",
            json=payload,
            timeout=TIMEOUT
        )
        print(f"Status Code: {response.status_code}")
        print_response(response)
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_analyze_and_anonymize() -> bool:
    """Test complete analyze and anonymize flow"""
    print_section("5. ANALYZE & ANONYMIZE - COMPREHENSIVE")

    text = TEST_DATA["comprehensive"]
    print(f"Input: {text}\n")

    try:
        # First analyze
        print("Step 1: Analyzing...")
        analyze_response = requests.post(
            f"{BASE_URL}/analyze",
            json={"text": text},
            timeout=TIMEOUT
        )

        if analyze_response.status_code == 200:
            print("✓ Analysis completed\n")
            analysis = analyze_response.json()
            print(f"Entities found: {analysis['entity_count']}")
            for entity in analysis['entities']:
                print(f"  - {entity['entity']}: {entity['text']} (score: {entity['score']})")

            # Then anonymize
            print("\nStep 2: Anonymizing...")
            operators = {
                "PERSON": "replace",
                "CCCD": "mask",
                "CMND": "mask",
                "PHONE_NUMBER": "mask",
                "EMAIL_ADDRESS": "mask",
                "LEGAL_CASE_ID": "replace"
            }

            anon_response = requests.post(
                f"{BASE_URL}/anonymize",
                json={
                    "text": text,
                    "operators": operators
                },
                timeout=TIMEOUT
            )

            if anon_response.status_code == 200:
                print("✓ Anonymization completed\n")
                anon = anon_response.json()
                print(f"Original:\n  {anon['original_text']}")
                print(f"\nAnonymized:\n  {anon['anonymized_text']}")
                print(f"\nEntities anonymized: {anon['entities_detected']}")
                return True
        return False

    except Exception as e:
        print(f"❌ Error: {e}")
        return False


def test_error_handling() -> bool:
    """Test error handling"""
    print_section("6. ERROR HANDLING TESTS")

    tests_passed = 0

    # Test 1: Empty text
    print("Test 1: Empty text")
    try:
        response = requests.post(
            f"{BASE_URL}/analyze",
            json={"text": ""},
            timeout=TIMEOUT
        )
        if response.status_code == 422:
            print("✓ Correctly rejected empty text\n")
            tests_passed += 1
        else:
            print(f"⚠ Unexpected status: {response.status_code}\n")
    except Exception as e:
        print(f"❌ Error: {e}\n")

    # Test 2: Text too long
    print("Test 2: Text exceeding max length")
    try:
        long_text = "a" * 200001
        response = requests.post(
            f"{BASE_URL}/analyze",
            json={"text": long_text},
            timeout=TIMEOUT
        )
        if response.status_code == 400:
            print("✓ Correctly rejected text exceeding max length\n")
            tests_passed += 1
        else:
            print(f"⚠ Unexpected status: {response.status_code}\n")
    except Exception as e:
        print(f"❌ Error: {e}\n")

    # Test 3: Invalid operator
    print("Test 3: Invalid operator type")
    try:
        response = requests.post(
            f"{BASE_URL}/anonymize",
            json={
                "text": "Test text",
                "operators": {"PERSON": "invalid_operator"}
            },
            timeout=TIMEOUT
        )
        # Should still work but with default operator
        if response.status_code == 200:
            print("✓ Request processed\n")
            tests_passed += 1
        else:
            print(f"⚠ Unexpected status: {response.status_code}\n")
    except Exception as e:
        print(f"❌ Error: {e}\n")

    return tests_passed >= 2


def main():
    """Run all tests"""
    print("\n" + "="*70)
    print(" Presidio Vietnamese Data Filter - API Test Suite")
    print("="*70)

    start_time = time.time()
    results = []

    try:
        # Check if API is running
        print("\nChecking if API is running...")
        try:
            requests.get(f"{BASE_URL}/health", timeout=5)
            print("✓ API is running\n")
        except:
            print("❌ API is not running. Please start the application:")
            print("   python -m uvicorn app.main:app --reload")
            sys.exit(1)

        # Run tests
        results.append(("Health Check", test_health()))
        results.append(("Configuration", test_config()))
        results.append(("Analyze - Simple", test_analyze(TEST_DATA["simple"], "Simple")))
        results.append(("Analyze - IDs", test_analyze(TEST_DATA["with_ids"], "With IDs")))
        results.append(("Analyze - Phone", test_analyze(TEST_DATA["with_phone"], "With Phone")))
        results.append(("Analyze - Email", test_analyze(TEST_DATA["with_email"], "With Email")))
        results.append(("Anonymize - Simple", test_anonymize(TEST_DATA["simple"], "Simple")))
        results.append(("Anonymize - Operators", test_anonymize(
            TEST_DATA["comprehensive"],
            "With Custom Operators",
            {"PERSON": "replace", "CCCD": "mask", "PHONE_NUMBER": "mask"}
        )))
        results.append(("Analyze & Anonymize", test_analyze_and_anonymize()))
        results.append(("Error Handling", test_error_handling()))

    except KeyboardInterrupt:
        print("\n\n⚠ Tests interrupted by user")
        sys.exit(1)

    # Print summary
    print_section("TEST SUMMARY")
    passed = sum(1 for _, result in results if result)
    total = len(results)

    for test_name, result in results:
        status = "✓ PASS" if result else "❌ FAIL"
        print(f"{status:8} - {test_name}")

    elapsed = time.time() - start_time
    print(f"\n{'='*70}")
    print(f"Results: {passed}/{total} passed ({(passed/total)*100:.1f}%)")
    print(f"Elapsed: {elapsed:.2f}s")
    print(f"{'='*70}\n")

    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
