"""
File structure for the project

This module documents the complete file structure of Presidio Vietnamese Data Filter
"""

project_structure = """
Presidio Vietnamese Data Filter/
│
├── app/                           # Main application package
│   ├── __init__.py               # Package initialization
│   ├── main.py                   # FastAPI application & REST API endpoints
│   ├── config.py                 # Configuration management
│   ├── logging_config.py         # Structured logging setup
│   ├── presidio_engine.py        # Core Presidio engine
│   └── recognizers.py            # Custom Vietnamese entity recognizers
│
├── tests/                        # Test files (optional)
│   ├── __init__.py
│   ├── test_recognizers.py
│   └── test_api.py
│
├── docs/                         # Documentation (optional)
│   ├── api.md
│   ├── architecture.md
│   └── vietnamese_patterns.md
│
├── requirements.txt              # Python dependencies
├── gunicorn_config.py           # Gunicorn production configuration
├── Dockerfile                    # Docker image definition
├── docker-compose.yml           # Docker Compose configuration
├── nginx.conf                   # Nginx reverse proxy configuration
├── Makefile                     # Build automation commands
├── .env.example                 # Example environment variables
├── .gitignore                   # Git ignore patterns
├── .dockerignore                # Docker ignore patterns
│
├── README.md                    # Main documentation
├── DEPLOYMENT.md                # Deployment guide
├── examples.py                  # Usage examples
├── test_api.py                 # API test suite
│
├── run_local.sh                # Linux/macOS startup script
└── run_local.bat               # Windows startup script

Key Files Description:
======================

app/main.py
-----------
- FastAPI application
- REST API endpoints: /health, /analyze, /anonymize, /config
- Request/response models
- Exception handlers
- Middleware for request tracking

app/config.py
-------------
- Settings with Pydantic
- Entity configuration
- Operator mappings
- Pattern definitions
- Confidence thresholds

app/presidio_engine.py
----------------------
- PresidioEngine class (core logic)
- Methods: analyze(), anonymize(), analyze_and_anonymize()
- Custom operator handling
- Error handling and logging

app/recognizers.py
------------------
- VietnamesePhoneNumberRecognizer
- CCCDRecognizer (12-digit ID)
- CMNDRecognizer (9-digit ID)
- LegalCaseIDRecognizer
- get_vietnamese_recognizers() helper

app/logging_config.py
---------------------
- JSONFormatter: Structured JSON logging
- TextFormatter: Human-readable logging
- setup_logging(): Configure logging
- get_logger(): Get logger instance

Dockerfile
----------
- Multi-stage build (builder + runtime)
- Installs dependencies and spaCy model
- Non-root user for security
- Health check configuration

docker-compose.yml
------------------
- Presidio service definition
- Optional Nginx service
- Network configuration
- Environment variables
- Restart policies

requirements.txt
----------------
- fastapi==0.104.1
- uvicorn==0.24.0
- presidio-analyzer==2.2.354
- presidio-anonymizer==2.2.354
- spacy==3.7.2
- pydantic==2.5.0
- python-dotenv==1.0.0
- Other dependencies

Configuration Files
====================

.env (created from .env.example)
- LOG_LEVEL: DEBUG, INFO, WARNING, ERROR, CRITICAL
- LOG_FORMAT: json or text
- DEBUG: false for production
- PORT: 8000
- HOST: 0.0.0.0
- SPACY_MODEL: vi_core_news_lg
- CONFIDENCE_THRESHOLD: 0.5
- MAX_TEXT_LENGTH: 100000

.gitignore
-----------
- Python cache and artifacts
- Virtual environments
- IDE configurations
- Environment files
- Logs and temporary files

.dockerignore
-------------
- Version control files
- Development files
- Python cache
- Test artifacts

Dockerfile Stages
=================

Stage 1: builder
- Python 3.11 slim base
- Install build tools
- Install Python dependencies
- Download spaCy Vietnamese model

Stage 2: runtime (final image)
- Lean Python 3.11 slim base
- Copy compiled packages from builder
- Copy spaCy model from builder
- Create non-root user
- Set environment variables
- Expose port 8000
- Configure health check
- Run Uvicorn

Docker Compose Services
=======================

presidio (main service)
- Image: built from Dockerfile
- Ports: 8000:8000
- Environment: LOG_LEVEL, LOG_FORMAT, DEBUG
- Restart: unless-stopped
- Health check: every 30s
- Network: presidio-network

nginx (optional, profile=production)
- Image: nginx:alpine
- Ports: 80:80, 443:443
- Used as reverse proxy
- Depends on: presidio service

Project Dependencies
====================

Core:
- FastAPI: REST API framework
- Uvicorn: ASGI server
- Pydantic: Data validation

NLP:
- Presidio Analyzer: Entity detection
- Presidio Anonymizer: Data anonymization
- spaCy: NLP processing (Vietnamese model)

Configuration:
- python-dotenv: Load environment variables
- pydantic-settings: Settings management

Optional:
- pytest: Unit testing
- gunicorn: Production WSGI server
- nginx: Reverse proxy
"""

if __name__ == "__main__":
    print(project_structure)
