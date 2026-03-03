@echo off
REM Startup script for Presidio Vietnamese Data Filter (Windows)

setlocal enabledelayedexpansion

echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║   Presidio Vietnamese Data Filter - Startup Script     ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Check Python version
echo Checking Python version...
python --version
if errorlevel 1 (
    echo Error: Python not found. Please install Python 3.11+
    pause
    exit /b 1
)

REM Check if virtual environment exists
if not exist "venv" (
    echo.
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo Error: Failed to create virtual environment
        pause
        exit /b 1
    )
    echo Virtual environment created successfully
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo Error: Failed to activate virtual environment
    pause
    exit /b 1
)

REM Install dependencies
echo.
echo Installing dependencies...
pip install -q -r requirements.txt
if errorlevel 1 (
    echo Error: Failed to install dependencies
    pause
    exit /b 1
)
echo Dependencies installed successfully

REM Download spaCy model
echo.
echo Checking Vietnamese spaCy model...
python -m spacy validate vi_core_news_lg > nul 2>&1
if errorlevel 1 (
    echo Downloading vi_core_news_lg model...
    python -m spacy download vi_core_news_lg
    if errorlevel 1 (
        echo Warning: Failed to download spaCy model. Please run manually:
        echo   python -m spacy download vi_core_news_lg
    )
) else (
    echo spaCy model already downloaded
)

REM Create .env if not exists
if not exist ".env" (
    echo.
    echo Creating .env file from example...
    copy .env.example .env
    if errorlevel 1 (
        echo Error: Failed to create .env file
        pause
        exit /b 1
    )
    echo .env file created successfully
)

REM Display startup information
echo.
echo ════════════════════════════════════════════════════════
echo Configuration:
for /f "tokens=2 delims==" %%A in ('findstr /B "HOST" .env') do echo   Host: %%A
for /f "tokens=2 delims==" %%A in ('findstr /B "PORT" .env') do echo   Port: %%A
for /f "tokens=2 delims==" %%A in ('findstr /B "LOG_LEVEL" .env') do echo   Log Level: %%A
for /f "tokens=2 delims==" %%A in ('findstr /B "LOG_FORMAT" .env') do echo   Log Format: %%A
echo ════════════════════════════════════════════════════════
echo.

REM Start the application
echo Starting application...
echo API will be available at http://localhost:8000
echo Documentation at http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop the server...
echo.

python -m uvicorn app.main:app --reload

pause
