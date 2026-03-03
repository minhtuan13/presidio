# 🎯 Deploy FREE - Hướng Dẫn Chi Tiết

Deploy **Backend + Frontend completely FREE** 100%

---

## 📊 Top Free Options

| Solution | Frontend | Backend | Cost | Limits |
|----------|----------|---------|------|--------|
| **Netlify** | ✅ Free | ❌ | $0 | 100GB/tháng |
| **Vercel** | ✅ Free | ✅ API | $0 | 100GB/tháng |
| **GitHub Pages** | ✅ Free | ❌ | $0 | Static only |
| **Render** | ✅ Free | ✅ Free | $0 | Sleep after 15min idle |
| **Railway** | ✅ Free | ✅ Free | $5 credit/tháng | $0 if < $5 |
| **Google Cloud Run** | ✅ Free | ✅ Free | $0 | 2M requests/tháng |
| **Heroku** | ❌ | ❌ | Paid | Phiên bản free đã hết |
| **Replit** | ✅ Free | ✅ Free | $0 | Always on paid |
| **Firebase** | ✅ Free | ❌ | $0 | Frontend only |

---

## 🏆 BEST FREE DEPLOYMENT

### **Option A: Vercel (RECOMMENDED - Easiest)**

**Deploy cả Backend + Frontend FREE**

#### Bước 1: Setup GitHub

```bash
cd "MS Data filter"
git init
git add .
git commit -m "Initial commit"
git branch -M main

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/presidio.git
git push -u origin main
```

#### Bước 2: Deploy Backend trên Vercel

1. Đi https://vercel.com
2. Sign up with GitHub
3. Click "New Project"
4. Import repository
5. **Root Directory:** `.` (root)
6. **Environment Variables:**
   ```
   LOG_LEVEL=INFO
   LOG_FORMAT=json
   ```
7. Click Deploy

**Vercel sẽ tự detect Python + FastAPI!**

Backend URL: `https://your-repo-name.vercel.app`

#### Bước 3: Deploy Frontend trên Vercel

1. New Project
2. Same repo
3. **Root Directory:** `frontend`
4. **Environment Variables:**
   ```
   VITE_API_URL=https://your-repo-name.vercel.app
   ```
5. Deploy

**✅ DONE! Both working FREE!**

Frontend: `https://presidio-frontend.vercel.app`
Backend: `https://your-repo-name.vercel.app`

---

### **Option B: Google Cloud Run (FREE + Powerful)**

**Backend + Frontend on Google Cloud Run (Free tier)**

#### Bước 1: Create GCP Account

1. Đi https://cloud.google.com
2. Sign up
3. Enable "Cloud Run API" + "Container Registry"

#### Bước 2: Build & Push Image

```bash
# Login
gcloud auth login
gcloud config set project YOUR_PROJECT_ID

# Build backend image
docker build -t gcr.io/YOUR_PROJECT_ID/presidio-backend .
docker push gcr.io/YOUR_PROJECT_ID/presidio-backend

# Build frontend image
cd frontend
docker build -t gcr.io/YOUR_PROJECT_ID/presidio-frontend .
docker push gcr.io/YOUR_PROJECT_ID/presidio-frontend
```

#### Bước 3: Deploy Backend

```bash
gcloud run deploy presidio-backend \
  --image gcr.io/YOUR_PROJECT_ID/presidio-backend \
  --platform managed \
  --region us-central1 \
  --memory 1Gi \
  --allow-unauthenticated \
  --set-env-vars LOG_LEVEL=INFO
```

Copy Backend URL từ output.

#### Bước 4: Deploy Frontend

```bash
gcloud run deploy presidio-frontend \
  --image gcr.io/YOUR_PROJECT_ID/presidio-frontend \
  --platform managed \
  --region us-central1 \
  --memory 512Mi \
  --allow-unauthenticated \
  --set-env-vars VITE_API_URL=YOUR_BACKEND_URL
```

**✅ Both deployed FREE on GCP!**

- Free tier: 2M requests/tháng
- Auto-scale
- Always on (không sleep)

---

### **Option C: Render + Netlify (Hybrid)**

**Frontend on Netlify, Backend on Render - both FREE**

#### Frontend: Netlify (Dễ)

```bash
# Login
cd frontend
npm run build

# Option 1: Drag & Drop
# Kéo folder "dist" vào https://netlify.com

# Option 2: Netlify CLI
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

Netlify URL: `https://your-site.netlify.app`

#### Backend: Render

1. Đi https://render.com
2. Sign up
3. New → Web Service
4. Connect GitHub
5. **Runtime:** Python
6. **Build Command:** `pip install -r requirements.txt && python -m spacy download vi_core_news_lg`
7. **Start Command:** `gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app`
8. **Environment Variables:**
   ```
   LOG_LEVEL=INFO
   LOG_FORMAT=json
   ```
9. Deploy

Render URL: `https://your-app.onrender.com`

#### Setup Netlify Environment

Netlify Dashboard → Settings → Build & Deploy → Environment:

```
VITE_API_URL=https://your-app.onrender.com
```

Redeploy frontend.

**✅ Both deployed FREE!**

⚠️ Note: Render free tier sleeps after 15 min idle → gọi API lại sẽ chậm lần đầu.

---

### **Option D: Railway.app (Best UX)**

**Backend + Frontend + Database - $5 credit free/tháng**

#### Bước 1: Setup

1. Đi https://railway.app
2. Sign up
3. Create new project

#### Bước 2: Deploy Backend

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Creating project
railway init

# Link project
railway link YOUR_PROJECT_ID

# Deploy
railway up
```

#### Bước 3: Deploy Frontend

```bash
cd frontend
railway init
railway up
```

#### Bước 4: Setup Environment

Railway → Variables:
```
BACKEND_URL=http://your-backend-url
VITE_API_URL=$BACKEND_URL
```

**✅ Nice dashboard, very easy!**

$5 free credit/tháng = plenty for small project

---

### **Option E: GitHub Pages (Frontend Only)**

**Frontend 100% free static hosting**

#### Bước 1: Build

```bash
cd frontend
npm run build
```

#### Bước 2: Deploy

```bash
# Install gh-pages
npm install --save-dev gh-pages

# Add to package.json:
"homepage": "https://YOUR_USERNAME.github.io/presidio",
"deploy": "npm run build && gh-pages -d dist"

# Deploy
npm run deploy
```

#### Bước 3: Access

Frontend: `https://YOUR_USERNAME.github.io/presidio`

**⚠️ Backend không được** → Cần external backend (GCP, Render, etc)

---

## 💡 BEST COMBINATION FOR FREE

### **Recommended Setup**

```
┌─────────────────────────────────┐
│  Frontend: Vercel (FREE)         │
│  Backend: Google Cloud Run       │
│  Database: Firebase (FREE)       │
│  Total Cost: $0/month            │
└─────────────────────────────────┘
```

### **Step by Step**

#### 1. Backend on Google Cloud Run

```bash
# Install gcloud CLI
curl https://sdk.cloud.google.com | bash

# Setup
gcloud init
gcloud auth login
gcloud config set project YOUR_PROJECT

# Build & Deploy
docker build -t gcr.io/YOUR_PROJECT/presidio .
docker push gcr.io/YOUR_PROJECT/presidio
gcloud run deploy presidio \
  --image gcr.io/YOUR_PROJECT/presidio \
  --allow-unauthenticated \
  --region us-central1
```

Get Backend URL từ output → `https://presidio-xxxxx.run.app`

#### 2. Frontend on Vercel

```bash
# Push to GitHub
git push origin main

# Vercel auto-detect và deploy
# (setup GitHub integration)
```

Environment variable:
```
VITE_API_URL=https://presidio-xxxxx.run.app
```

#### 3. Done!

```
✅ Frontend: https://presidio-frontend.vercel.app
✅ Backend: https://presidio-xxxxx.run.app
✅ Cost: $0/month
```

---

## 📋 FREE DEPLOYMENT CHECKLIST

### Google Cloud Run + Vercel (BEST)

- [ ] Create GitHub account
- [ ] Create GCP account (free $300 credit!)
- [ ] Create Vercel account
- [ ] Push code to GitHub
- [ ] Deploy Backend to GCP
  ```bash
  docker build -t gcr.io/PROJECT/presidio .
  docker push gcr.io/PROJECT/presidio
  gcloud run deploy presidio --image gcr.io/PROJECT/presidio
  ```
- [ ] Deploy Frontend to Vercel
  ```bash
  # Just push to GitHub, Vercel auto-deploys
  ```
- [ ] Set Environment Variables in Vercel
- [ ] Test both URLs

---

## 🔧 If Backend Sleep (Render)

Render free tier sleeps after 15 min idle → chậm lần đầu.

**Fix:**
```bash
# Ping endpoint every 10 min
# Thêm vào frontend:

setInterval(async () => {
  await fetch(import.meta.env.VITE_API_URL + '/health')
}, 10 * 60 * 1000)
```

---

## 📊 COST COMPARISON

### Free Deploy 1

| Service | Cost | Storage | CPU |
|---------|------|---------|-----|
| Vercel | $0 | 100GB | Shared |
| GCP Run | $0 | 5GB | Serverless |
| **Total** | **$0** | **105GB** | **Good** |

### Free Deploy 2

| Service | Cost | Storage | CPU |
|---------|------|---------|-----|
| Netlify | $0 | 100GB | Shared |
| Render | $0 | Limited | Shared |
| **Total** | **$0** | **100GB** | **Good** |

---

## ⚡ QUICK START (30 MIN)

### Setup #1: Vercel (Easiest)

```bash
# 1. GitHub
cd "MS Data filter"
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/YOU/presidio.git
git push -u origin main

# 2. Vercel
# Open https://vercel.com
# Click "Import Project"
# Select your GitHub repo
# Deploy! ✅

# 3. Set Env Vars in Vercel
VITE_API_URL=https://your-backend.vercel.app

# Done! Live on Vercel.com
```

### Setup #2: GCP + Netlify (More Control)

```bash
# 1. GCP Backend
gcloud run deploy presidio --source .

# 2. Netlify Frontend
cd frontend && npm run build
# Drag dist/ vào netlify.com

# Done! Both live
```

---

## 📞 Support Free Services

| Service | Issues | Support |
|---------|--------|---------|
| **Vercel** | Minor | Email → Fast |
| **GCP** | Rare | Chat → Good |
| **Render** | Cold start | Email → Slow |
| **Railway** | Rare | Discord → Good |
| **Netlify** | Rare | Forum → Good |

---

## 🎯 FINAL RECOMMENDATION

### **Best for Beginners:**
```
→ Vercel (both frontend + backend)
→ 5 min setup, zero config
→ Auto-deploy on git push
```

### **Best for Learning:**
```
→ Google Cloud Run (backend)
→ Netlify (frontend)
→ Understand infrastructure
```

### **Best for Small Project:**
```
→ Railway.app
→ Nice dashboard
→ $5 free credit/month
```

### **Best for Zero Cost:**
```
→ GCP Cloud Run + Vercel
→ Completely free forever
→ Great performance
```

---

## ✅ Done!

Pick **option A (Vercel)** - easiest & fastest!

```bash
# Push to GitHub → Auto-deploy → Live!
```

**That's it!** No server, no payment, just GitHub + Vercel! 🚀
