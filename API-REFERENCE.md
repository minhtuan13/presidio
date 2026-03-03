# API Reference

## Overview

Presidio Vietnamese Data Filter provides a RESTful API for detecting and anonymizing sensitive Vietnamese data.

**Base URL:** `http://localhost:8000`

**Authentication:** Currently no authentication required (add as needed for production)

**Content-Type:** All requests and responses use `application/json`

---

## Endpoints

### 1. Health Check

Check API health status and uptime.

```http
GET /health
```

**Parameters:** None

**Response (200 OK):**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 234.567
}
```

**Example:**
```bash
curl http://localhost:8000/health
```

---

### 2. Analyze Text

Detect sensitive entities in provided text.

```http
POST /analyze
```

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "text": "string (required)",
  "entities": ["string"] | null,
  "language": "string (default: vi)",
  "score_threshold": number | null
}
```

**Parameters:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| text | string | Yes | - | Text to analyze (max 100,000 characters) |
| entities | array[string] | No | All enabled | Entity types to detect |
| language | string | No | "vi" | Language code |
| score_threshold | number | No | 0.5 | Confidence threshold (0-1) |

**Supported Entities:**
- `PERSON` - Person names
- `CCCD` - Citizen ID (12 digits)
- `CMND` - National ID (9 digits)
- `PHONE_NUMBER` - Vietnamese phone numbers
- `EMAIL_ADDRESS` - Email addresses
- `LEGAL_CASE_ID` - Legal case IDs (HS-YYYY-XXXXXX)

**Response (200 OK):**
```json
{
  "text": "string",
  "entities": [
    {
      "entity": "string",
      "text": "string",
      "start": integer,
      "end": integer,
      "score": number
    }
  ],
  "entity_count": integer,
  "processing_time_ms": number
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| text | string | Original input text |
| entities | array | Detected entities |
| entity_count | integer | Number of detected entities |
| processing_time_ms | number | Processing time in milliseconds |

**Entity Object:**

| Field | Type | Description |
|-------|------|-------------|
| entity | string | Entity type |
| text | string | Detected text |
| start | integer | Start position in original text |
| end | integer | End position in original text |
| score | number | Confidence score (0-1) |

**Examples:**

```bash
# Analyze with default entities
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Tôi là Nguyễn Văn A, CCCD: 123456789012"
  }'

# Analyze specific entities
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Liên hệ: nguyenvana@gmail.com, điện thoại: 0901234567",
    "entities": ["EMAIL_ADDRESS", "PHONE_NUMBER"],
    "score_threshold": 0.7
  }'
```

**Response Example:**
```json
{
  "text": "Tôi là Nguyễn Văn A, CCCD: 123456789012",
  "entities": [
    {
      "entity": "PERSON",
      "text": "Nguyễn Văn A",
      "start": 6,
      "end": 18,
      "score": 0.95
    },
    {
      "entity": "CCCD",
      "text": "123456789012",
      "start": 27,
      "end": 39,
      "score": 1.0
    }
  ],
  "entity_count": 2,
  "processing_time_ms": 45.23
}
```

**Error Responses:**

```json
// 400 Bad Request
{
  "detail": "Text exceeds maximum length of 100000 characters"
}

// 422 Validation Error
{
  "detail": [
    {
      "loc": ["body", "text"],
      "msg": "field required",
      "type": "value_error.missing"
    }
  ]
}

// 500 Internal Server Error
{
  "detail": "Analysis failed: <error message>"
}
```

---

### 3. Anonymize Text

Detect and anonymize sensitive entities in text.

```http
POST /anonymize
```

**Request Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "text": "string (required)",
  "entities": ["string"] | null,
  "operators": {
    "ENTITY_TYPE": "mask|replace|hash|redact"
  } | null,
  "language": "string (default: vi)"
}
```

**Parameters:**

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| text | string | Yes | - | Text to anonymize |
| entities | array[string] | No | All enabled | Entity types to anonymize |
| operators | object | No | Default config | Custom operators per entity type |
| language | string | No | "vi" | Language code |

**Operator Types:**

| Operator | Description | Example |
|----------|-------------|---------|
| mask | Mask characters | nguyenvana@gmail.com → ********************|
| replace | Replace with custom text | Nguyễn Văn A → [NGƯỜI] |
| hash | Replace with hash | 123456789012 → 8f9c8e8d7a6b5c4d3e2f1a0b9c8d7e6f |
| redact | Remove entirely | CCCD: 123456789012 → CCCD:  |

**Response (200 OK):**
```json
{
  "original_text": "string",
  "anonymized_text": "string",
  "entities_detected": integer,
  "processing_time_ms": number
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| original_text | string | Original text |
| anonymized_text | string | Anonymized text |
| entities_detected | integer | Number of entities anonymized |
| processing_time_ms | number | Processing time in milliseconds |

**Examples:**

```bash
# Anonymize with default operators
curl -X POST http://localhost:8000/anonymize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Nguyễn Văn A có CCCD: 123456789012"
  }'

# Anonymize with custom operators
curl -X POST http://localhost:8000/anonymize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Nguyễn Văn A, điện thoại: 0901234567, email: a@example.com",
    "operators": {
      "PERSON": "replace",
      "PHONE_NUMBER": "mask",
      "EMAIL_ADDRESS": "hash"
    }
  }'

# Anonymize selective entities
curl -X POST http://localhost:8000/anonymize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "CCCD: 123456789012, CMND: 123456789",
    "entities": ["CCCD"]
  }'
```

**Response Example:**
```json
{
  "original_text": "Nguyễn Văn A có CCCD: 123456789012",
  "anonymized_text": "[NGƯỜI] có CCCD: ************",
  "entities_detected": 2,
  "processing_time_ms": 52.15
}
```

---

### 4. Get Configuration

Retrieve current API configuration.

```http
GET /config
```

**Parameters:** None

**Response (200 OK):**
```json
{
  "api_title": "string",
  "api_version": "string",
  "enabled_entities": ["string"],
  "spacy_model": "string",
  "confidence_threshold": number,
  "max_text_length": integer,
  "default_operator": "string"
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| api_title | string | API name |
| api_version | string | API version |
| enabled_entities | array | Available entity types |
| spacy_model | string | NLP model in use |
| confidence_threshold | number | Default confidence threshold |
| max_text_length | integer | Maximum text length accepted |
| default_operator | string | Default anonymization operator |

**Example:**
```bash
curl http://localhost:8000/config
```

**Response Example:**
```json
{
  "api_title": "Presidio Vietnamese Data Filter",
  "api_version": "1.0.0",
  "enabled_entities": ["PERSON", "EMAIL_ADDRESS", "PHONE_NUMBER", "CCCD", "CMND", "LEGAL_CASE_ID"],
  "spacy_model": "vi_core_news_lg",
  "confidence_threshold": 0.5,
  "max_text_length": 100000,
  "default_operator": "mask"
}
```

---

## Response Headers

All responses include:

```
X-Process-Time: <processing time in seconds>
```

---

## Error Handling

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 400 | Bad Request | Invalid input (text too long, etc.) |
| 422 | Unprocessable Entity | Validation error |
| 500 | Internal Server Error | Server error |

### Error Response Format

```json
{
  "detail": "string"
}
```

---

## Rate Limiting

Currently no rate limiting. To enable, use Nginx:

```nginx
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req zone=api_limit burst=20 nodelay;
```

---

## Pagination & Batch Processing

Large texts should be processed in appropriate chunks:

```python
# Recommended approach
text = "your very long text..."
chunk_size = 50000
chunks = [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]

for chunk in chunks:
    response = requests.post(
        "http://localhost:8000/analyze",
        json={"text": chunk}
    )
```

---

## Performance Considerations

- Average response time: 40-60ms
- Scale horizontally with docker-compose
- Use appropriate `score_threshold` to trade accuracy for speed
- Batch similar requests together

### Response Time by Operation

| Operation | Avg Time | Max Time |
|-----------|----------|----------|
| Health check | <1ms | <1ms |
| Analyze (100 chars) | 10-20ms | 50ms |
| Analyze (1000 chars) | 20-40ms | 60ms |
| Anonymize (100 chars) | 15-30ms | 60ms |
| Anonymize (1000 chars) | 30-50ms | 80ms |

---

## Python Client Example

```python
import requests

BASE_URL = "http://localhost:8000"

# Analyze
response = requests.post(
    f"{BASE_URL}/analyze",
    json={"text": "Nguyễn Văn A, CCCD: 123456789012"}
)
print(response.json())

# Anonymize
response = requests.post(
    f"{BASE_URL}/anonymize",
    json={
        "text": "Nguyễn Văn A, CCCD: 123456789012",
        "operators": {"PERSON": "replace", "CCCD": "mask"}
    }
)
print(response.json())
```

---

## cURL Cheatsheet

```bash
# GET
curl http://localhost:8000/health

# POST with JSON
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{"text":"Your text here"}'

# Pretty print JSON response
curl -s http://localhost:8000/config | jq

# Save response to file
curl http://localhost:8000/health > response.json

# Include headers
curl -i http://localhost:8000/health
```

---

**API Version:** 1.0.0
**Last Updated:** 2024-01-15
