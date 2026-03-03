# 🚀 Deploy Guide - Presidio Vietnamese Data Filter

Hướng dẫn chi tiết deploy project này trên mọi platform.

## 📋 Tùy Chọn Deploy

| Platform | Độ Khó | Chi Phí | Thời Gian | Khuyên |
|----------|--------|--------|-----------|--------|
| **Docker Local** | ⭐ | Free | 5 phút | ✅ Bắt đầu |
| **Netlify** (Frontend) | ⭐ | $0-99/tháng | 5 phút | ✅ Dễ nhất |
| **Vercel** (Frontend) | ⭐ | $0-50/tháng | 5 phút | ✅ Dễ nhất |
| **Heroku** (Both) | ⭐⭐ | $7-50/tháng | 10 phút | ✅ Nhanh |
| **AWS EC2** | ⭐⭐⭐ | $5-50/tháng | 30 phút | ⭐ Phổ biến |
| **Google Cloud Run** | ⭐⭐ | $0-50/tháng | 15 phút | ⭐ Tốt |
| **DigitalOcean** | ⭐⭐ | $5-40/tháng | 20 phút | ⭐ Giá rẻ |
| **Kubernetes** | ⭐⭐⭐⭐ | $10+/tháng | 1 giờ | ⭐ Enterprise |

---

## Cách 1️⃣: Docker Local (Dễ Nhất - 5 Phút)

### Yêu cầu
- Docker Desktop: https://www.docker.com/

### Bước 1: Clone hoặc copy project

```bash
cd "MS Data filter"
```

### Bước 2: Start Stack

```bash
docker-compose up
```

### Bước 3: Access

```
🌐 Frontend: http://localhost:5173
📡 Backend API: http://localhost:8000
📚 API Docs: http://localhost:8000/docs
```

### Bước 4: Stop

```bash
docker-compose down
```

**✅ Done!** Production stack chạy locally

---

## Cách 2️⃣: Netlify (Frontend Only - 5 Phút)

Dùng cho **frontend** chỉ. Backend hosted riêng.

### Bước 1: Build Frontend

```bash
cd frontend
npm run build
# Folder output: dist/
```

### Bước 2: Tạo Netlify Account

1. Đi https://netlify.com
2. Đăng ký (free)
3. Choose "Deploy manually"

### Bước 3: Deploy

```bash
# Cách 1: Drag & Drop (Dễ nhất)
# Kéo folder "dist" vào Netlify web

# Cách 2: Netlify CLI
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Bước 4: Configure Backend URL

Netlify Settings → Environment variables:

```
VITE_API_URL=https://your-api-domain.com:8000
```

**✅ Frontend deployed!** Bây giờ deploy backend riêng.

---

## Cách 3️⃣: Vercel (Frontend Only - 5 Phút)

### Bước 1: Setup

1. Đi https://vercel.com
2. Login với GitHub
3. Import project

### Bước 2: Configure

**Build Settings:**
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Root Directory: `frontend`

**Environment Variables:**
```
VITE_API_URL=https://your-api.com:8000
```

### Bước 3: Deploy

Click "Deploy" - tự động deploy!

**Auto-deploy** mỗi khi push code lên GitHub.

**✅ Done!** Auto-redeploy mỗi commit.

---

## Cách 4️⃣: Heroku (Backend + Frontend - 15 Phút)

### Bước 1: Tạo Heroku Account

1. Đi https://heroku.com
2. Đăng ký (credit card cần)
3. Tạo 2 apps: `my-app-backend` và `my-app-frontend`

### Bước 2A: Deploy Backend

```bash
# Login Heroku
heroku login

# Tạo app
heroku create my-app-backend --stack=heroku-22

# Setup environment
heroku config:set LOG_LEVEL=INFO VITE_API_URL=... -a my-app-backend

# Deploy
git subtree push --prefix . heroku main
# hoặc
git push heroku main
```

### Bước 2B: Deploy Frontend

```bash
cd frontend

# Tạo app
heroku create my-app-frontend --stack=heroku-22 --buildpack heroku/nodejs

# Set backend URL
heroku config:set VITE_API_URL=https://my-app-backend.herokuapp.com -a my-app-frontend

# Deploy
git subtree push --prefix frontend heroku main
```

### Bước 3: Access

```
Frontend: https://my-app-frontend.herokuapp.com
Backend: https://my-app-backend.herokuapp.com
```

**✅ Both deployed on Heroku!**

---

## Cách 5️⃣: AWS (Recommended - 30 Phút)

### Backend: EC2 + Gunicorn + Supervisor

#### Bước 1: Create EC2 Instance

```bash
# Tạo Ubuntu 22.04 EC2:
# - t2.micro (free tier)
# - Security group: SSHs (22), HTTP (80), HTTPS (443), Custom (8000)
```

#### Bước 2: Connect & Setup

```bash
# SSH vào server
ssh -i your-key.pem ubuntu@your-ip

# Update
sudo apt update && sudo apt upgrade -y

# Install Python
sudo apt install -y python3.11 python3.11-venv python3-pip

# Clone project
git clone https://github.com/your-repo presidio
cd presidio

# Setup Python
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m spacy download vi_core_news_lg
```

#### Bước 3: Setup Supervisor

```bash
sudo apt install supervisor

# Tạo config
sudo nano /etc/supervisor/conf.d/presidio.conf
```

Paste config:

```ini
[program:presidio]
directory=/home/ubuntu/presidio
command=/home/ubuntu/presidio/venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app --bind 0.0.0.0:8000
autostart=true
autorestart=true
user=ubuntu
environment=LOG_LEVEL=INFO,LOG_FORMAT=json
stdout_logfile=/var/log/supervisor/presidio.log
```

```bash
# Start
sudo supervisorctl reread
sudo supervisorctl update
sudo supervisorctl start presidio
```

#### Bước 4: Setup Nginx

```bash
sudo apt install nginx

# Remove default
sudo rm /etc/nginx/sites-enabled/default

# Tạo config
sudo nano /etc/nginx/sites-available/presidio
```

Paste:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable
sudo ln -s /etc/nginx/sites-available/presidio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### Bước 5: SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
sudo systemctl enable certbot.timer
```

### Frontend: CloudFront + S3

#### Bước 1: Build Frontend

```bash
cd frontend
npm run build
```

#### Bước 2: Create S3 Bucket

```bash
aws s3 mb s3://my-presidio-frontend
aws s3 sync dist/ s3://my-presidio-frontend/ --delete
```

#### Bước 3: Create CloudFront

AWS Console → CloudFront → Create Distribution:
- Origin: S3 bucket
- Default root object: `index.html`
- Viewer protocol: Redirect HTTP to HTTPS

#### Bước 4: Configure Domain

Route 53 → Create record pointing to CloudFront

**✅ AWS Deployed!**

---

## Cách 6️⃣: Google Cloud Run (Easy - 15 Phút)

### Backend: Cloud Run

```bash
# Login
gcloud auth login
gcloud config set project your-project

# Build image
docker build -t gcr.io/your-project/presidio-backend .
docker push gcr.io/your-project/presidio-backend

# Deploy
gcloud run deploy presidio-backend \
  --image gcr.io/your-project/presidio-backend \
  --platform managed \
  --region us-central1 \
  --memory 2Gi \
  --timeout 60 \
  --set-env-vars LOG_LEVEL=INFO

# Get URL
gcloud run services describe presidio-backend --region us-central1
```

### Frontend: Firebase Hosting

```bash
# Login
firebase login

# Build
cd frontend
npm run build

# Deploy
firebase deploy
```

**✅ GCP Deployed!**

---

## Cách 7️⃣: DigitalOcean (Budget-Friendly - 20 Phút)

### Create Droplet

```bash
# Khuyến nghị:
# - Ubuntu 22.04
# - $6/tháng (512MB RAM, 1 CPU)
# - Enable backups
```

### Deploy (Similar to AWS)

```bash
# SSH vào droplet
ssh root@your-ip

# Copy cấu hình từ AWS/Linux steps trên
# Cài Python, clone repo, setup Gunicorn + Supervisor + Nginx

# Sau một vài lệnh, live!
```

**Cost:** ~$6/tháng

---

## Cách 8️⃣: Kubernetes (Enterprise - 1 Giờ)

### Requirement

```bash
# Cài kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# Cài minikube (local) hoặc dùng cloud (AWS EKS, GKE)
```

### Manifests

Tạo file `k8s/deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: presidio-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: presidio-backend
  template:
    metadata:
      labels:
        app: presidio-backend
    spec:
      containers:
      - name: backend
        image: presidio-backend:1.0.0
        ports:
        - containerPort: 8000
        env:
        - name: LOG_LEVEL
          value: "INFO"
        resources:
          requests:
            memory: "512Mi"
            cpu: "250m"
          limits:
            memory: "1Gi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 20
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: presidio-backend-service
spec:
  selector:
    app: presidio-backend
  ports:
  - protocol: TCP
    port: 80
    targetPort: 8000
  type: LoadBalancer
```

### Deploy

```bash
# Apply manifests
kubectl apply -f k8s/

# Check status
kubectl get pods
kubectl get services

# Scale up/down
kubectl scale deployment presidio-backend --replicas=5

# View logs
kubectl logs -f deployment/presidio-backend
```

---

## 📊 So Sánh Solutions

### Development
```bash
docker-compose up           # Dễ nhất ✅
```

### Production - Small (< 1000 users)
```bash
# Option 1: Heroku
heroku create my-app
git push heroku main

# Option 2: DigitalOcean
# $6/tháng, follow AWS instructions
```

### Production - Medium (1000-10000 users)
```bash
# AWS EC2 + CloudFront
# $10-50/tháng
```

### Production - Large (10000+ users)
```bash
# Kubernetes + Cloud Platform
# $100+/tháng
```

---

## 🔧 Deploy Checklist

- [ ] Code pushed to Git
- [ ] Environment variables configured
- [ ] Database setup (if needed)
- [ ] SSL/HTTPS enabled
- [ ] Health checks configured
- [ ] Logging setup
- [ ] Monitoring configured
- [ ] Backups enabled
- [ ] Domain/DNS pointing to server
- [ ] Tested in production

---

## 🐛 Common Deploy Issues

### Issue: "ModuleNotFoundError: No module named 'app'"

```bash
# Fix: Make sure working directory correct
cd "MS Data filter"  # Root directory
python -m uvicorn app.main:app --reload
```

### Issue: "Port 8000 already in use"

```bash
# Linux/Mac
lsof -i :8000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Issue: "CORS error"

Frontend không gọi được API. Fix trong `app/main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Issue: "spaCy model not found"

```bash
python -m spacy download vi_core_news_lg
```

---

## 🚀 Fast Track Deploy (20 phút)

**Heroku - Nhanh nhất:**

```bash
# Terminal 1: Backend
cd "MS Data filter"
git init
git add .
git commit -m "Initial"
heroku create my-presidio-backend
git push heroku main

# Terminal 2: Frontend
cd frontend
npm run build
heroku create my-presidio-frontend --buildpack heroku/nodejs
git subtree push --prefix frontend heroku main
```

**Done!** 2 heroku apps running.

---

## 💰 Chi Phí / Tháng

| Setup | Cost | Notes |
|-------|------|-------|
| **Heroku** | $7-50 | Dễ, không setup |
| **DigitalOcean** | $5-40 | VPS, setup cần |
| **AWS** | $5-100 | Scalable, phức tạp |
| **GCP** | $0-50 | Free tier lớn |
| **Netlify/Vercel** | $0-19 | Frontend only |
| **Kubernetes** | $50+ | Enterprise |

---

## 📚 Resources

- **Heroku Docs**: https://devcenter.heroku.com/
- **AWS Docs**: https://docs.aws.amazon.com/
- **GCP Docs**: https://cloud.google.com/docs
- **DigitalOcean**: https://docs.digitalocean.com/
- **Kubernetes**: https://kubernetes.io/docs/

---

## ✅ Quick Decision Tree

```
Deploy thế nào?
├─ Local dev?
│  └─ docker-compose up ✅
├─ Frontend only?
│  ├─ Netlify (dễ) ✅
│  └─ Vercel (tự động deploy) ✅
├─ Cả backend + frontend?
│  ├─ < 1000 users
│  │  └─ Heroku (dễ) ✅
│  ├─ 1000-10000 users
│  │  └─ AWS/GCP ✅
│  └─ > 10000 users
│     └─ Kubernetes ✅
└─ Ngân sách hạn chế?
   └─ DigitalOcean $5/tháng ✅
```

---

**Khuyến nghị:**
- **Bắt đầu:** Docker Local hoặc Heroku
- **Production:** AWS hoặc GCP
- **Enterprise:** Kubernetes

Good luck! 🚀
