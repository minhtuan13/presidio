.PHONY: help install install-dev run run-dev test test-api lint format clean docker-build docker-run docker-stop docs

help:
	@echo "Presidio Vietnamese Data Filter - Makefile Commands"
	@echo ""
	@echo "Installation:"
	@echo "  make install          Install production dependencies"
	@echo "  make install-dev      Install development dependencies"
	@echo ""
	@echo "Running:"
	@echo "  make run              Run application with gunicorn (production)"
	@echo "  make run-dev          Run application with reload (development)"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build     Build Docker image"
	@echo "  make docker-run       Run Docker container"
	@echo "  make docker-stop      Stop Docker container"
	@echo ""
	@echo "Testing:"
	@echo "  make test             Run Python examples"
	@echo "  make test-api         Run API tests"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint             Run linting checks"
	@echo "  make format           Format code"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean            Clean cache and temporary files"
	@echo "  make docs             Generate documentation"

# Installation
install:
	pip install -r requirements.txt
	python -m spacy download vi_core_news_lg

install-dev: install
	pip install pytest black pylint mypy

# Running
run:
	gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app --bind 0.0.0.0:8000

run-dev:
	python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Docker
docker-build:
	docker build -t presidio-vietnamese:latest .

docker-run: docker-build
	docker run -d \
		--name presidio-vietnamese \
		-p 8000:8000 \
		-e LOG_LEVEL=INFO \
		--restart unless-stopped \
		presidio-vietnamese:latest

docker-stop:
	docker stop presidio-vietnamese || true
	docker rm presidio-vietnamese || true

# Testing
test:
	python examples.py

test-api:
	@echo "Starting API test suite..."
	python test_api.py

test-unit:
	pytest tests/ -v

# Code Quality
lint:
	pylint app/ || true
	mypy app/ --ignore-missing-imports || true

format:
	black app/ examples.py test_api.py

# Utilities
clean:
	find . -type f -name '*.pyc' -delete
	find . -type d -name '__pycache__' -delete
	find . -type d -name '*.egg-info' -exec rm -rf {} + || true
	rm -rf .pytest_cache .mypy_cache .coverage htmlcov

docs:
	@echo "To view API documentation:"
	@echo "  1. Start the application: make run-dev"
	@echo "  2. Open http://localhost:8000/docs in your browser"
	@echo "  3. Alternative: http://localhost:8000/redoc"
