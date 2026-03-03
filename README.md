# Presidio Vietnamese Data Filter

[![Python Version](https://img.shields.io/badge/python-3.11%2B-blue)](https://www.python.org/downloads/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104.1-green)](https://fastapi.tiangolo.com/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Production-ready Python application using **Microsoft Presidio** to detect and anonymize sensitive Vietnamese data.

## Features

✨ **Comprehensive Vietnamese Entity Detection:**
- **PERSON** - Person names
- **EMAIL_ADDRESS** - Email addresses
- **PHONE_NUMBER** - Vietnamese phone numbers (0xxx, +84xxx)
- **CCCD** - Vietnamese Citizen ID Card (12 digits)
- **CMND** - Vietnamese National ID (9 digits)
- **LEGAL_CASE_ID** - Legal case IDs (format: HS-YYYY-XXXXXX)

🔐 **Multiple Anonymization Operators:**
- **Mask** - Replace characters with mask character (*)
- **Replace** - Replace with custom text
- **Hash** - Replace with hash value
- **Redact** - Remove entirely

⚡ **Production-Ready:**
- Structured JSON logging
- RESTful API with FastAPI
- Docker & Docker Compose support
- Configuration management
- Error handling
- Health checks
- Type hints throughout

📝 **Custom Pattern Recognizers:**
- Vietnamese phone numbers (domestic and international)
- CCCD and CMND patterns
- Legal case IDs

## System Requirements

- Python 3.11+
- Docker & Docker Compose (optional)
- 4GB+ RAM for spaCy model
- Linux/macOS/Windows

## Installation

### Local Development

1. **Clone the repository:**
```bash
git clone <repository-url>
cd MS\ Data\ filter
```

2. **Create virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies:**
```bash
pip install -r requirements.txt
```

4. **Download Vietnamese spaCy model:**
```bash
python -m spacy download vi_core_news_lg
```

5. **Create .env file:**
```bash
cp .env.example .env
```

6. **Run the application:**
```bash
python -m uvicorn app.main:app --reload
```

The API will be available at http://localhost:8000

### Docker Setup

1. **Build and run with Docker Compose:**
```bash
docker-compose up -d
```

2. **Check logs:**
```bash
docker-compose logs -f presidio
```

3. **Access the API:**
- Main API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

4. **Stop the application:**
```bash
docker-compose down
```

### Production Deployment

1. **Using Docker:**
```bash
# Build image
docker build -t presidio-vietnamese:latest .

# Run container
docker run -d \
  --name presidio \
  -p 8000:8000 \
  -e LOG_LEVEL=INFO \
  -e LOG_FORMAT=json \
  --restart unless-stopped \
  presidio-vietnamese:latest
```

2. **With Nginx reverse proxy:**
```bash
# Enable production profile in docker-compose
docker-compose --profile production up -d
```

3. **Environment Variables:**
```env
LOG_LEVEL=INFO              # DEBUG, INFO, WARNING, ERROR, CRITICAL
LOG_FORMAT=json             # json or text
DEBUG=false
PORT=8000
HOST=0.0.0.0
SPACY_MODEL=vi_core_news_lg
CONFIDENCE_THRESHOLD=0.5
MAX_TEXT_LENGTH=100000
```

## API Documentation

### Base URL
```
http://localhost:8000
```

### Endpoints

#### 1. Health Check
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 123.456
}
```

#### 2. Analyze Text
```http
POST /analyze
```

**Request:**
```json
{
  "text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567, email: a@example.com",
  "entities": ["PERSON", "CCCD", "PHONE_NUMBER", "EMAIL_ADDRESS"],
  "language": "vi",
  "score_threshold": 0.5
}
```

**Response:**
```json
{
  "text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567, email: a@example.com",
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
      "start": 30,
      "end": 42,
      "score": 1.0
    },
    {
      "entity": "PHONE_NUMBER",
      "text": "0901234567",
      "start": 55,
      "end": 65,
      "score": 1.0
    },
    {
      "entity": "EMAIL_ADDRESS",
      "text": "a@example.com",
      "start": 72,
      "end": 85,
      "score": 0.99
    }
  ],
  "entity_count": 4,
  "processing_time_ms": 45.23
}
```

#### 3. Anonymize Text
```http
POST /anonymize
```

**Request:**
```json
{
  "text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567",
  "entities": ["PERSON", "CCCD", "PHONE_NUMBER"],
  "operators": {
    "PERSON": "replace",
    "CCCD": "mask",
    "PHONE_NUMBER": "mask"
  }
}
```

**Response:**
```json
{
  "original_text": "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567",
  "anonymized_text": "Tôi là [NGƯỜI], số CCCD: ************, điện thoại: **********",
  "entities_detected": 3,
  "processing_time_ms": 52.15
}
```

#### 4. Get Configuration
```http
GET /config
```

**Response:**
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

### Error Responses

**Bad Request (400):**
```json
{
  "detail": "Text exceeds maximum length of 100000 characters"
}
```

**Internal Server Error (500):**
```json
{
  "detail": "Internal server error"
}
```

## Project Structure

```
├── app/
│   ├── __init__.py                 # Package initialization
│   ├── main.py                     # FastAPI application & endpoints
│   ├── config.py                   # Configuration management
│   ├── logging_config.py           # Structured logging setup
│   ├── presidio_engine.py          # Core Presidio engine
│   └── recognizers.py              # Custom Vietnamese recognizers
├── requirements.txt                # Python dependencies
├── Dockerfile                      # Production Docker image
├── docker-compose.yml              # Docker Compose configuration
├── .env.example                    # Example environment variables
├── .gitignore                      # Git ignore rules
├── .dockerignore                   # Docker ignore rules
├── nginx.conf                      # Nginx configuration (optional)
└── README.md                       # This file
```

## Configuration

### Custom Entity Configuration

Edit `app/config.py` to modify:

```python
# Enabled entities
ENABLED_ENTITIES = [
    "PERSON",
    "EMAIL_ADDRESS",
    "PHONE_NUMBER",
    "CCCD",
    "CMND",
    "LEGAL_CASE_ID"
]

# Operator configurations
OPERATOR_CONFIG = {
    "PERSON": {
        "type": "replace",
        "new_value": "[NGƯỜI]"
    },
    "EMAIL_ADDRESS": {
        "type": "mask",
        "masking_char": "*"
    },
    # ... more configurations
}

# Confidence threshold
CONFIDENCE_THRESHOLD = 0.5
```

### Pattern Customization

Modify regex patterns in `app/config.py`:

```python
PHONE_PATTERN = r"(?:\+84|0)[0-9]{8,9}(?![\d])"
CCCD_PATTERN = r"\b\d{12}\b"
CMND_PATTERN = r"\b\d{9}\b"
LEGAL_CASE_ID_PATTERN = r"HS-\d{4}-\d{6}"
```

Or customize recognizers in `app/recognizers.py`

## Usage Examples

### Python Client

```python
import requests

# Base URL
BASE_URL = "http://localhost:8000"

# Example text
text = "Tôi là Nguyễn Văn A, số CCCD: 123456789012, điện thoại: 0901234567"

# Analyze
response = requests.post(
    f"{BASE_URL}/analyze",
    json={"text": text}
)
entities = response.json()

# Anonymize
response = requests.post(
    f"{BASE_URL}/anonymize",
    json={
        "text": text,
        "operators": {
            "PERSON": "replace",
            "CCCD": "mask",
            "PHONE_NUMBER": "mask"
        }
    }
)
result = response.json()
print(result["anonymized_text"])
```

### Using FastAPI Directly

```python
from app.presidio_engine import get_engine

# Get engine
engine = get_engine()

# Analyze
entities = engine.analyze("Tôi là Nguyễn Văn A, CCCD: 123456789012")
print(entities)

# Anonymize
result = engine.analyze_and_anonymize(
    text="Tôi là Nguyễn Văn A, CCCD: 123456789012",
    operators={"PERSON": "mask", "CCCD": "replace"}
)
print(result["anonymized_text"])
```

### cURL

```bash
# Health check
curl http://localhost:8000/health

# Analyze
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Tôi là Nguyễn Văn A, CCCD: 123456789012",
    "entities": ["PERSON", "CCCD"]
  }'

# Anonymize
curl -X POST http://localhost:8000/anonymize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Tôi là Nguyễn Văn A, CCCD: 123456789012",
    "operators": {"PERSON": "replace", "CCCD": "mask"}
  }'
```

## Performance Optimization

### For High Traffic:

1. **Increase uvicorn workers:**
```bash
uvicorn app.main:app --workers 4 --worker-class uvicorn.workers.UvicornWorker
```

2. **Use Gunicorn:**
```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app
```

3. **Enable caching:**
```python
# Cache spaCy model in memory
# Adjust CONFIDENCE_THRESHOLD for faster processing
```

4. **Docker resource limits:**
```yaml
services:
  presidio:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G
```

## Logging

### Log Levels
- **DEBUG** - Detailed debugging information
- **INFO** - General information messages
- **WARNING** - Warning messages
- **ERROR** - Error messages
- **CRITICAL** - Critical errors

### JSON Structured Logging Example
```json
{
  "timestamp": "2024-01-15T10:30:45.123456",
  "level": "INFO",
  "logger": "app.presidio_engine",
  "message": "Text analysis completed",
  "module": "presidio_engine",
  "function": "analyze",
  "line": 85,
  "extra": {
    "text_length": 150,
    "entities_detected": 3,
    "entity_types": ["PERSON", "CCCD"]
  }
}
```

## Security Considerations

1. **Input Validation:**
   - Max text length enforced
   - Entity type validation
   - Score threshold validation

2. **Data Protection:**
   - Logging does not include sensitive data
   - Process is stateless
   - No data persistence

3. **Access Control:**
   - Use reverse proxy (Nginx) for production
   - Implement API authentication if needed
   - Use HTTPS in production

4. **Container Security:**
   - Non-root user execution
   - Minimal base image (python:3.11-slim)
   - Health checks enabled
   - Resource limits recommended

## Troubleshooting

### spaCy Model Not Found
```bash
python -m spacy download vi_core_news_lg
```

### Port Already in Use
```bash
# Linux/macOS
lsof -i :8000
kill -9 <PID>

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### High Memory Usage
- Reduce worker count
- Lower confidence threshold
- Process text in batches
- Use smaller spaCy model (if available)

### Slow Processing
- Check log level (reduce to WARNING for production)
- Verify spaCy model is loaded correctly
- Monitor CPU usage
- Consider text preprocessing

## Testing

```bash
# Run with test data
python -c "
from app.presidio_engine import get_engine

engine = get_engine()
text = 'Tôi là Nguyễn Văn A, CCCD: 123456789012, điện thoại: 0901234567'
result = engine.analyze_and_anonymize(text)
print('Original:', result['original_text'])
print('Anonymized:', result['anonymized_text'])
"
```

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/improvement`)
3. Commit changes (`git commit -am 'Add improvement'`)
4. Push to branch (`git push origin feature/improvement`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues and questions:
- Create GitHub Issues
- Check existing documentation
- Review API documentation at `/docs`

## Credits

- **Microsoft Presidio** - Entity detection and anonymization
- **spaCy** - NLP processing
- **FastAPI** - Web framework
- **Pydantic** - Data validation

## Changelog

### Version 1.0.0 (2024-01-15)
- Initial release
- Support for Vietnamese entities (PERSON, CCCD, CMND, PHONE_NUMBER, EMAIL_ADDRESS, LEGAL_CASE_ID)
- FastAPI endpoints for analyze and anonymize
- Docker and Docker Compose support
- Structured JSON logging
- Comprehensive documentation

---

**Last Updated:** 2024-01-15
**Status:** Production Ready ✅
