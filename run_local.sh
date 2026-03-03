#!/bin/bash

# Startup script for Presidio Vietnamese Data Filter
# This script handles environment setup and application startup

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}"
echo "╔════════════════════════════════════════════════════════╗"
echo "║   Presidio Vietnamese Data Filter - Startup Script     ║"
echo "╚════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check Python version
echo "Checking Python version..."
PYTHON_VERSION=$(python --version 2>&1)
echo -e "${GREEN}✓${NC} $PYTHON_VERSION"

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo -e "\n${YELLOW}Virtual environment not found. Creating...${NC}"
    python -m venv venv
    echo -e "${GREEN}✓${NC} Virtual environment created"
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate
echo -e "${GREEN}✓${NC} Virtual environment activated"

# Install dependencies
echo -e "\n${YELLOW}Installing dependencies...${NC}"
pip install -q -r requirements.txt
echo -e "${GREEN}✓${NC} Dependencies installed"

# Download spaCy model
echo -e "\n${YELLOW}Checking Vietnamese spaCy model...${NC}"
python -m spacy validate vi_core_news_lg > /dev/null 2>&1 || {
    echo "Downloading vi_core_news_lg model..."
    python -m spacy download vi_core_news_lg
}
echo -e "${GREEN}✓${NC} spaCy model ready"

# Create .env if not exists
if [ ! -f ".env" ]; then
    echo -e "\n${YELLOW}Creating .env file from example...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✓${NC} .env file created"
fi

# Display startup information
echo -e "\n${GREEN}════════════════════════════════════════════════════════${NC}"
echo "Configuration:"
echo "  Host: $(grep HOST .env | cut -d'=' -f2)"
echo "  Port: $(grep PORT .env | cut -d'=' -f2)"
echo "  Log Level: $(grep LOG_LEVEL .env | cut -d'=' -f2)"
echo "  Log Format: $(grep LOG_FORMAT .env | cut -d'=' -f2)"
echo -e "${GREEN}════════════════════════════════════════════════════════${NC}"

# Start the application
echo -e "\n${YELLOW}Starting application...${NC}"
echo "API will be available at http://localhost:8000"
echo "Documentation at http://localhost:8000/docs"
echo -e "\nPress Ctrl+C to stop the server...\n"

python -m uvicorn app.main:app --reload
