# Deployment Guide - Presidio Vietnamese Data Filter

## Table of Contents
1. [Local Development](#local-development)
2. [Docker Deployment](#docker-deployment)
3. [Production Deployment](#production-deployment)
4. [Cloud Platforms](#cloud-platforms)
5. [Monitoring & Logging](#monitoring--logging)
6. [Scaling](#scaling)

## Local Development

### Quick Start

1. **Clone and setup:**
```bash
git clone <repository-url>
cd MS\ Data\ filter
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download vi_core_news_lg
```

2. **Configure environment:**
```bash
cp .env.example .env
```

3. **Run the application:**
```bash
python -m uvicorn app.main:app --reload
```

4. **Test the API:**
```bash
# In another terminal
python test_api.py
```

## Docker Deployment

### Using Docker Compose (Recommended for Development)

1. **Build and run:**
```bash
docker-compose up -d
```

2. **Check logs:**
```bash
docker-compose logs -f presidio
```

3. **Access API:**
- Main API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

4. **Stop:**
```bash
docker-compose down
```

### Using Docker CLI (Production)

1. **Build image:**
```bash
docker build -t presidio-vietnamese:1.0.0 .
```

2. **Run container:**
```bash
docker run -d \
  --name presidio-vietnamese \
  --restart unless-stopped \
  -p 8000:8000 \
  -e LOG_LEVEL=INFO \
  -e LOG_FORMAT=json \
  -e DEBUG=false \
  -v $(pwd)/.env:/app/.env:ro \
  presidio-vietnamese:1.0.0
```

3. **Monitor:**
```bash
docker logs -f presidio-vietnamese
```

4. **Stop and remove:**
```bash
docker stop presidio-vietnamese
docker rm presidio-vietnamese
```

## Production Deployment

### Systemd Service (Linux)

1. **Create service file** at `/etc/systemd/system/presidio.service`:

```ini
[Unit]
Description=Presidio Vietnamese Data Filter
After=network.target

[Service]
Type=notify
User=presidio
WorkingDirectory=/opt/presidio-vietnamese
Environment="PATH=/opt/presidio-vietnamese/venv/bin"
ExecStart=/opt/presidio-vietnamese/venv/bin/python -m \
  uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

2. **Setup and start:**
```bash
sudo mkdir -p /opt/presidio-vietnamese
sudo cp -r . /opt/presidio-vietnamese/
sudo chown -R presidio:presidio /opt/presidio-vietnamese
sudo systemctl daemon-reload
sudo systemctl enable presidio
sudo systemctl start presidio
```

3. **Monitor:**
```bash
sudo systemctl status presidio
sudo journalctl -u presidio -f
```

### Reverse Proxy with Nginx

1. **Create nginx configuration** at `/etc/nginx/sites-available/presidio`:

```nginx
upstream presidio_backend {
    least_conn;
    server 127.0.0.1:8000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

server {
    listen 80;
    server_name your-domain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    # SSL certificates (using Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_types application/json;
    gzip_min_length 1000;

    location / {
        proxy_pass http://presidio_backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check (no logging)
    location /health {
        proxy_pass http://presidio_backend/health;
        access_log off;
    }
}
```

2. **Enable site and test:**
```bash
sudo ln -s /etc/nginx/sites-available/presidio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

3. **Setup SSL with Let's Encrypt:**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
```

## Cloud Platforms

### AWS Deployment

#### Using ECS with Docker

1. **Create ECR repository:**
```bash
aws ecr create-repository --repository-name presidio-vietnamese
aws ecr get-login-password | docker login --username AWS --password-stdin <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
```

2. **Push image:**
```bash
docker build -t presidio-vietnamese:latest .
docker tag presidio-vietnamese:latest <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/presidio-vietnamese:latest
docker push <AWS_ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/presidio-vietnamese:latest
```

3. **Create ECS cluster and task definition** (via AWS Console or CLI)

#### Using Lambda (for smaller workloads)

See AWS Lambda deployment documentation for FastAPI applications.

### Google Cloud Run

1. **Create and test Docker image locally:**
```bash
docker build -t presidio-vietnamese .
docker run -p 8000:8000 presidio-vietnamese
```

2. **Push to Container Registry:**
```bash
gcloud auth configure-docker
docker tag presidio-vietnamese gcr.io/PROJECT-ID/presidio-vietnamese
docker push gcr.io/PROJECT-ID/presidio-vietnamese
```

3. **Deploy to Cloud Run:**
```bash
gcloud run deploy presidio-vietnamese \
  --image gcr.io/PROJECT-ID/presidio-vietnamese \
  --platform managed \
  --region us-central1 \
  --memory 4Gi \
  --cpu 2 \
  --allow-unauthenticated \
  --set-env-vars LOG_LEVEL=INFO,LOG_FORMAT=json
```

### Heroku

1. **Create Procfile:**
```
web: gunicorn -w 4 -k uvicorn.workers.UvicornWorker app.main:app
```

2. **Deploy:**
```bash
heroku login
heroku create your-app-name
git push heroku main
```

## Monitoring & Logging

### Application Monitoring

1. **Health check endpoint:**
```bash
curl http://localhost:8000/health
```

2. **Application logs:**
```bash
# View recent logs
docker logs presidio-vietnamese -n 100

# Follow logs
docker logs -f presidio-vietnamese
```

### Prometheus Metrics (Optional)

Install Prometheus client:
```bash
pip install prometheus-client
```

Add to `app/main.py`:
```python
from prometheus_client import Counter, Histogram, generate_latest
from fastapi.responses import Response

# Define metrics
analyze_counter = Counter('analyze_total', 'Total analyze requests')
anonymize_counter = Counter('anonymize_total', 'Total anonymize requests')
processing_time = Histogram('processing_time_seconds', 'Processing time')

@app.get("/metrics")
async def metrics():
    return Response(content=generate_latest(), media_type="text/plain")
```

### Centralized Logging with ELK Stack

1. **Install logging plugin:**
```bash
pip install python-logstash-async
```

2. **Configure in `app/logging_config.py`:**
```python
import logstash
handler = logstash.TCPLogstashHandler('logstash-host', 5000)
logger.addHandler(handler)
```

## Scaling

### Horizontal Scaling with Docker

1. **Using Docker Swarm:**
```bash
docker swarm init
docker stack deploy -c docker-compose.yml presidio
docker service scale presidio_presidio=3
```

2. **Using Kubernetes:**

Create `k8s-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: presidio-vietnamese
spec:
  replicas: 3
  selector:
    matchLabels:
      app: presidio-vietnamese
  template:
    metadata:
      labels:
        app: presidio-vietnamese
    spec:
      containers:
      - name: presidio
        image: presidio-vietnamese:latest
        ports:
        - containerPort: 8000
        resources:
          requests:
            memory: "2Gi"
            cpu: "1"
          limits:
            memory: "4Gi"
            cpu: "2"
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
  name: presidio-service
spec:
  selector:
    app: presidio-vietnamese
  ports:
  - port: 80
    targetPort: 8000
  type: LoadBalancer
```

Deploy:
```bash
kubectl apply -f k8s-deployment.yaml
```

### Performance Tuning

1. **Increase workers:**
```bash
gunicorn -w 8 -k uvicorn.workers.UvicornWorker app.main:app
```

2. **Adjust resources in docker-compose.yml:**
```yaml
resources:
  limits:
    cpus: '2'
    memory: 4G
  reservations:
    cpus: '1'
    memory: 2G
```

3. **Database connection pooling** (if using persistence):
```python
# Use connection pooling
sqlalchemy_engine = create_engine(
    DATABASE_URL,
    poolclass=NullPool,  # or use pool_size, max_overflow
)
```

## Troubleshooting

### High Memory Usage
- Check number of workers: `reduce with -w flag`
- Lower confidence threshold in config
- Monitor with `docker stats`

### Slow Responses
- Check CPU usage: `docker stats`
- Review logs for errors
- Consider adding more workers

### Connection Issues
- Verify nginx configuration
- Check firewall rules
- Review proxy settings

```bash
# Debug connectivity
curl -v http://localhost:8000/health
```

---

**Last Updated:** 2024-01-15
