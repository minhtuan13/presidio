# Installation & Setup Guide

Complete step-by-step guide to set up and run the entire Presidio Vietnamese Data Filter project.

## Prerequisites

Before starting, ensure you have:

- **Node.js** 16+ (LTS recommended) - [Download](https://nodejs.org/)
- **npm** 7+ (comes with Node.js)
- **Python** 3.11+ (for backend) - [Download](https://www.python.org/)
- **Git** (optional, for version control)
- **Docker** (optional, for containerized setup)
- **VS Code** (recommended editor) - [Download](https://code.visualstudio.com/)

Verify installations:

```bash
node --version    # v18.0+
npm --version     # 8.0+
python --version  # 3.11+
```

## Project Structure

```
MS Data filter/
├── app/                    # Backend (Python/FastAPI)
│   ├── main.py
│   ├── config.py
│   └── ...
├── frontend/              # Frontend (React/TypeScript)
│   ├── src/
│   ├── package.json
│   └── ...
├── docker-compose.yml    # Full stack Docker setup
└── README.md
```

## Option 1: Local Development (Recommended for Development)

### Step 1: Backend Setup (Terminal 1)

```bash
# Navigate to project root
cd "MS Data filter"

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Download Vietnamese spaCy model
python -m spacy download vi_core_news_lg

# Copy environment file
cp .env.example .env

# Start the backend server
python -m uvicorn app.main:app --reload
```

Backend will be available at: **http://localhost:8000**

API documentation: **http://localhost:8000/docs**

### Step 2: Frontend Setup (Terminal 2)

```bash
# Navigate to frontend directory
cd "MS Data filter/frontend"

# Install Node dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

Frontend will be available at: **http://localhost:5173**

### Step 3: Test the Application

Open **http://localhost:5173** in your browser and:

1. Enter Vietnamese text
2. Click "Analyze" to detect entities
3. Select operator and click "Anonymize"
4. View results with highlighted entities

## Option 2: Docker Setup (Recommended for Production)

### Prerequisites

- Docker installed: [Download](https://www.docker.com/)
- Docker Compose: Usually included with Docker Desktop

Verify: `docker --version` and `docker-compose --version`

### Full Stack Deployment (One Command)

```bash
# Navigate to project root
cd "MS Data filter"

# Start both frontend and backend
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

### Individual Container Setup

**Backend:**
```bash
docker build -t presidio-backend .
docker run -p 8000:8000 presidio-backend
```

**Frontend:**
```bash
cd frontend
docker build -t presidio-frontend .
docker run -p 5173:5173 presidio-frontend
```

## Option 3: Production Deployment

### Build Production Bundles

```bash
# Backend
# (Already production-ready with Python)

# Frontend
cd frontend
npm run build
# Output: dist/ folder with static files
```

### Deploy Frontend

Choose one of these options:

#### A. Netlify (Easiest for Beginners)

1. Sign up: https://netlify.com
2. Connect GitHub repository
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add environment variables:
   - `VITE_API_URL=https://your-api-domain.com`
6. Deploy!

#### B. Vercel

1. Sign up: https://vercel.com
2. Import project from GitHub
3. Same configuration as Netlify
4. Auto-deploys on git push

#### C. Traditional Hosting (VPS, Linode, DigitalOcean)

```bash
# Build frontend
cd frontend
npm run build

# Copy dist/ to web server
scp -r dist/* user@your-server:/var/www/presidio

# Configure Nginx (see DEPLOYMENT.md)
```

#### D. Docker Swarm/Kubernetes

See DEPLOYMENT.md for cloud deployment instructions.

### Deploy Backend

```bash
# Using Gunicorn (Production WSGI)
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app

# Or using Docker
docker build -t presidio-backend .
docker run -p 8000:8000 -e LOG_LEVEL=INFO presidio-backend
```

## Verification & Testing

### Backend Health Check

```bash
# Check if backend is running
curl http://localhost:8000/health

# Should return:
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime_seconds": 123.45
}
```

### Frontend Loading

Open **http://localhost:5173** and verify:
- ✅ Header displays project name
- ✅ Text input area is visible
- ✅ Buttons are clickable
- ✅ Console shows no errors

### API Connection Test

In frontend browser console:

```javascript
// Test API connection
fetch('http://localhost:8000/health')
  .then(r => r.json())
  .then(d => console.log('Connected!', d))
  .catch(e => console.error('Connection failed:', e))
```

### Full Functionality Test

1. Enter text: "Tôi là Nguyễn Văn A, CCCD: 123456789012"
2. Click "Analyze" → Should show 2 entities
3. Click "Anonymize" → Should show masked text
4. Export result as JSON
5. Check console for no errors

## Troubleshooting

### Backend Won't Start

```bash
# Check if port 8000 is in use
# Windows:
netstat -ano | findstr :8000

# macOS/Linux:
lsof -i :8000

# Kill process:
# Windows:
taskkill /PID <PID> /F

# macOS/Linux:
kill -9 <PID>
```

### spaCy Model Download Failed

```bash
# Retry with cache clear
pip cache purge
python -m spacy download vi_core_news_lg

# Or manual install
python -m spacy download https://github.com/explosion/spacy-models/releases/download/vi_core_news_lg-3.7.0/vi_core_news_lg-3.7.0-py3-none-any.whl
```

### Frontend Port Already in Use

```bash
# Use different port
npm run dev -- --port 5174

# Or kill process on 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Docker Connection Issues

```bash
# Check if containers are running
docker ps

# View logs
docker logs <container_id>

# Restart containers
docker-compose restart

# Full rebuild
docker-compose down
docker-compose up --build
```

### API Connection Fails with CORS Error

**Solution:** Configure backend CORS in `app/config.py`:

```python
# Add to app/main.py
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Environment Variables Not Loading

```bash
# Frontend: Create .env file
cd frontend
cp .env.example .env
# Edit .env with correct values

# Backend: Create .env file
cp .env.example .env

# Restart servers after changing .env
```

## Environment Configuration

### Backend (.env)

```env
LOG_LEVEL=INFO              # DEBUG, INFO, WARNING, ERROR
LOG_FORMAT=json             # json or text
DEBUG=false                 # true for development
PORT=8000
HOST=0.0.0.0
SPACY_MODEL=vi_core_news_lg
CONFIDENCE_THRESHOLD=0.5
MAX_TEXT_LENGTH=100000
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:8000
VITE_API_TIMEOUT=30000
VITE_APP_NAME=Presidio Vietnamese Data Filter
VITE_APP_VERSION=1.0.0
```

## Next Steps

After successful installation:

1. **Read Documentation:**
   - Backend: `README.md`
   - Frontend: `frontend/README.md`

2. **Explore Features:**
   - API: `http://localhost:8000/docs`
   - Examples: Run `python examples.py`

3. **Customize:**
   - Modify recognizers in `app/recognizers.py`
   - Update UI in `frontend/src/components/`

4. **Deploy:**
   - Follow DEPLOYMENT.md for production
   - Configure databases if needed
   - Set up monitoring

## Development Workflow

### Daily Development

```bash
# Terminal 1 - Backend
cd "MS Data filter"
source venv/bin/activate  # Windows: venv\Scripts\activate
python -m uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd "MS Data filter/frontend"
npm run dev

# Terminal 3 - Testing
npm run test-api
python examples.py
```

### Version Control

```bash
# Initialize git
git init

# Create .gitignore
# (Already created in templates)

# Make first commit
git add .
git commit -m "Initial commit: Presidio Vietnamese"

# Push to remote
git remote add origin https://github.com/user/repo.git
git branch -M main
git push -u origin main
```

## Performance Checklist

- [ ] Backend using gunicorn (production)
- [ ] Frontend built and minified
- [ ] Docker images optimized
- [ ] Environment variables configured
- [ ] CORS properly configured
- [ ] API timeouts set appropriately
- [ ] Logging configured
- [ ] Database backups scheduled (if applicable)
- [ ] Monitoring set up
- [ ] SSL/HTTPS enabled

## Security Checklist

- [ ] .env files not committed
- [ ] Secrets in environment variables
- [ ] CORS restricted to allowed origins
- [ ] Input validation on backend
- [ ] Rate limiting configured
- [ ] HTTPS enforced in production
- [ ] Headers security configured
- [ ] Dependencies updated
- [ ] No console errors in browser
- [ ] API authentication (if needed)

## Additional Resources

- **Backend Repository:** https://github.com/microsoft/presidio
- **React Documentation:** https://react.dev
- **FastAPI Documentation:** https://fastapi.tiangolo.com/
- **TailwindCSS Documentation:** https://tailwindcss.com/
- **Vite Documentation:** https://vitejs.dev/

## Getting Help

1. **Check Documentation:** Read README.md files
2. **Check Logs:** Review console and server logs
3. **Test API:** Use Swagger UI at `/docs`
4. **Test Components:** Use React DevTools browser extension
5. **Debug:** Enable DEBUG mode and check logs

## Quick Reference

| Task | Command |
|------|---------|
| Start Backend | `python -m uvicorn app.main:app --reload` |
| Start Frontend | `npm run dev` |
| Build Frontend | `npm run build` |
| Run Tests | `npm run test-api` |
| Check Types | `npm run type-check` |
| Format Code | `npm run format` |
| Docker Deploy | `docker-compose up` |
| Stop Docker | `docker-compose down` |

---

**Congratulations! You're ready to use Presidio Vietnamese!** 🎉

For detailed guides, see:
- Backend: `README.md` and `DEPLOYMENT.md`
- Frontend: `frontend/README.md` and `frontend/SETUP.md`

**Last Updated:** 2024-01-15
