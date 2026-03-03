# Quick Start Guide

Welcome to **Presidio Vietnamese Data Filter** - A production-ready system for detecting and anonymizing sensitive Vietnamese data.

## 🚀 Get Started in 5 Minutes

### Option 1: Local Development (Recommended for Learning)

**Prerequisites:** Python 3.11+

```bash
# 1. Clone and enter directory
cd "MS Data filter"

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Download Vietnamese language model
python -m spacy download vi_core_news_lg

# 5. Copy environment config
cp .env.example .env

# 6. Run the application
python -m uvicorn app.main:app --reload
```

The API will be available at **http://localhost:8000**

### Option 2: Docker (Recommended for Production)

**Prerequisites:** Docker & Docker Compose

```bash
# 1. Enter directory
cd "MS Data filter"

# 2. Start with Docker Compose
docker-compose up -d

# 3. Check if running
docker-compose logs -f presidio
```

Access at **http://localhost:8000**

## 📝 Quick Examples

### 1. Test the API

```bash
# Using curl
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Tôi là Nguyễn Văn A, CCCD: 123456789012, điện thoại: 0901234567"
  }'

# Run full test suite
python test_api.py
```

### 2. Basic Python Usage

```python
from app.presidio_engine import get_engine

engine = get_engine()

# Analyze text
text = "Nguyễn Văn A có CCCD: 123456789012"
entities = engine.analyze(text)
print(f"Found {len(entities)} entities")

# Anonymize text
result = engine.anonymize(text)
print(f"Anonymized: {result}")

# Do both at once
full = engine.analyze_and_anonymize(text)
print(full['anonymized_text'])
```

### 3. Run Examples

```bash
python examples.py
```

## 📚 API Documentation

### Health Check
```bash
GET /health
```

### Analyze Text
```bash
POST /analyze
Content-Type: application/json

{
  "text": "Your text here",
  "entities": ["PERSON", "CCCD", "PHONE_NUMBER"]  # optional
}
```

### Anonymize Text
```bash
POST /anonymize
Content-Type: application/json

{
  "text": "Your text here",
  "operators": {
    "PERSON": "replace",
    "CCCD": "mask"
  }
}
```

### API Documentation UI
- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc

## 🎯 Supported Entity Types

| Entity | Format | Example |
|--------|--------|---------|
| PERSON | Name | Nguyễn Văn A |
| CCCD | 12 digits | 123456789012 |
| CMND | 9 digits | 123456789 |
| PHONE_NUMBER | 0xxx, +84xxx | 0901234567 |
| EMAIL_ADDRESS | Email format | nguyenvana@gmail.com |
| LEGAL_CASE_ID | HS-YYYY-XXXXXX | HS-2024-123456 |

## 🔐 Anonymization Methods

1. **mask** - Replace with * or X characters
2. **replace** - Replace with custom text like [PERSON]
3. **hash** - Replace with hash value
4. **redact** - Remove entirely

## ⚙️ Configuration

Edit `.env` file:

```env
LOG_LEVEL=INFO              # DEBUG, INFO, WARNING, ERROR
LOG_FORMAT=json             # json or text
PORT=8000
HOST=0.0.0.0
CONFIDENCE_THRESHOLD=0.5    # 0 to 1
MAX_TEXT_LENGTH=100000
```

## 📂 Project Structure

```
MS Data filter/
├── app/                    # Main application
│   ├── main.py            # REST API
│   ├── config.py          # Configuration
│   ├── presidio_engine.py # Core logic
│   ├── recognizers.py     # Custom recognizers
│   └── logging_config.py  # Logging setup
├── requirements.txt        # Dependencies
├── Dockerfile             # Docker image
├── docker-compose.yml     # Docker setup
├── README.md              # Full documentation
└── DEPLOYMENT.md          # Deployment guide
```

## 🐛 Common Issues & Solutions

### spaCy Model Not Found
```bash
python -m spacy download vi_core_news_lg
```

### Port Already in Use
```bash
# Find and kill process using port 8000
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows
```

### Not Detecting Entities
- Check confidence_threshold in .env
- Verify input text is Vietnamese
- Review example.py for test cases

### Docker Issues
```bash
# Remove and rebuild
docker-compose down
docker-compose up -d --build
```

## 📖 Next Steps

1. **Explore API Documentation** - Go to http://localhost:8000/docs
2. **Read README.md** - Comprehensive documentation
3. **Review Examples** - Run `python examples.py`
4. **Check DEPLOYMENT.md** - Production deployment guide
5. **Customize Recognizers** - Edit `app/recognizers.py`

## 🤝 Common Operations

### Enable/Disable Entities
Edit `app/config.py` - ENABLED_ENTITIES list

### Change Anonymization Method
Edit `app/config.py` - OPERATOR_CONFIG dictionary

### Add Custom Pattern
Edit `app/recognizers.py` - Create new recognizer class

### Run in Production
```bash
# With Gunicorn
pip install gunicorn
gunicorn -c gunicorn_config.py app.main:app

# Or use docker
docker build -t presidio-vietnamese .
docker run -p 8000:8000 presidio-vietnamese
```

## 📊 Performance Tips

- Use appropriate `CONFIDENCE_THRESHOLD` (higher = faster, less sensitive)
- Increase workers: `--workers 4`
- Use `docker-compose` for easy scaling
- Enable gzip compression (nginx)

## 🔗 Useful Commands

```bash
# Development
make run-dev          # Start with auto-reload
make test             # Run examples
make test-api         # Run API tests

# Production
make run              # Start with gunicorn
make docker-build     # Build Docker image
make docker-run       # Run Docker container

# Utilities
make lint             # Run linting
make format           # Format code
make clean            # Clean cache
```

## 📞 Support

- **Full Documentation:** See README.md
- **Deployment Guide:** See DEPLOYMENT.md
- **Project Structure:** See PROJECT_STRUCTURE.md
- **API Test Suite:** Run `python test_api.py`
- **Code Examples:** Run `python examples.py`

## ✨ Key Features

✅ Vietnamese entity detection (PERSON, CCCD, CMND, PHONE, EMAIL, LEGAL_CASE)
✅ Custom regex patterns for Vietnamese data
✅ Multiple anonymization operators
✅ Production-ready with structured logging
✅ RESTful API with FastAPI
✅ Docker & Kubernetes ready
✅ Comprehensive documentation
✅ CI/CD ready with GitHub Actions

---

**Status:** Production Ready ✅
**Version:** 1.0.0
**Last Updated:** 2024-01-15
