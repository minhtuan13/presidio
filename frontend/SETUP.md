# Frontend Setup Guide

Complete setup and deployment guide for Presidio Vietnamese Data Filter Frontend.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Development Setup](#development-setup)
3. [Docker Setup](#docker-setup)
4. [Production Deployment](#production-deployment)
5. [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites

- Node.js 16+ (LTS recommended)
- npm or yarn
- Backend API running on `http://localhost:8000`

### 1. Local Development (5 minutes)

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser

### 2. Backend Connection

The frontend automatically connects to `http://localhost:8000`. If your backend is on a different URL, update `.env`:

```env
VITE_API_URL=http://your-backend-url:8000
```

## Development Setup

### Project Structure

```
frontend/
├── src/
│   ├── components/    # Reusable React components
│   ├── hooks/        # Custom React hooks
│   ├── api/          # API client
│   ├── types/        # TypeScript types
│   ├── utils/        # Helper functions
│   ├── App.tsx       # Main component
│   ├── main.tsx      # Entry point
│   └── index.css     # Global styles
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

### Development Commands

```bash
# Start development server with hot reload
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Code formatting
npm run format

# Build for production
npm run build

# Preview production build locally
npm run preview
```

### Adding Components

1. Create new file in `src/components/`:

```tsx
// src/components/MyComponent.tsx
import React from 'react'

interface MyComponentProps {
  title: string
}

export const MyComponent: React.FC<MyComponentProps> = ({ title }) => {
  return (
    <div className="p-4 bg-white rounded-lg">
      <h2 className="text-lg font-semibold">{title}</h2>
    </div>
  )
}
```

2. Export from `src/components/index.ts`:

```typescript
export { MyComponent } from './MyComponent'
```

3. Use in App.tsx:

```tsx
import { MyComponent } from '@components/index'

// In JSX:
<MyComponent title="Hello World" />
```

### Adding Hooks

1. Create new file in `src/hooks/`:

```typescript
// src/hooks/useMyHook.ts
import { useState } from 'react'

export const useMyHook = () => {
  const [value, setValue] = useState('')

  return { value, setValue }
}
```

2. Export from `src/hooks/index.ts` and use in components

## Docker Setup

### Build Docker Image

```bash
# Build frontend image
docker build -t presidio-frontend .

# Run container
docker run -p 5173:5173 presidio-frontend
```

### Using Docker Compose (Full Stack)

```bash
# Start both frontend and backend
docker-compose up

# Rebuild images
docker-compose up --build

# Stop services
docker-compose down
```

### Docker Compose Configuration

Frontend connects to backend via `http://backend:8000` inside Docker network.

```yaml
services:
  frontend:
    depends_on:
      - backend
  backend:
    # Backend service
```

## Production Deployment

### Build Production Files

```bash
# Install dependencies
npm install

# Build optimized bundle
npm run build

# Output: dist/ folder with static files
```

### Static Hosting (Recommended)

Ideal for: Netlify, Vercel, GitHub Pages, S3, CloudFront

```bash
# 1. Build application
npm run build

# 2. Deploy dist/ folder
# Netlify: Drag & drop dist/ folder
# Vercel: Push to GitHub, auto-deploy
# GitHub Pages: Push to gh-pages branch
```

**Env Variables for Production:**

Set in hosting platform:

```
VITE_API_URL=https://api.yourdomain.com
VITE_API_TIMEOUT=30000
```

### Docker Production Deployment

```bash
# Build image
docker build -t presidio-frontend:1.0.0 .

# Push to registry (Docker Hub, ECR, etc.)
docker tag presidio-frontend:1.0.0 myregistry/presidio-frontend:1.0.0
docker push myregistry/presidio-frontend:1.0.0

# Run container
docker run -d \
  -p 5173:5173 \
  -e VITE_API_URL=https://api.yourdomain.com \
  myregistry/presidio-frontend:1.0.0
```

### Kubernetes Deployment

Create `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: presidio-frontend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: presidio-frontend
  template:
    metadata:
      labels:
        app: presidio-frontend
    spec:
      containers:
      - name: frontend
        image: presidio-frontend:1.0.0
        ports:
        - containerPort: 5173
        env:
        - name: VITE_API_URL
          value: https://api.yourdomain.com
        livenessProbe:
          httpGet:
            path: /
            port: 5173
          initialDelaySeconds: 30
          periodSeconds: 10
```

Deploy:

```bash
kubectl apply -f k8s-deployment.yaml
```

### Nginx Reverse Proxy

For serving behind Nginx:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://frontend:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api/ {
        proxy_pass http://backend:8000;
        # Similar proxy settings...
    }
}
```

## Environment Configuration

### Available Variables

```env
# API Configuration
VITE_API_URL=http://localhost:8000           # Backend API URL
VITE_API_TIMEOUT=30000                       # Request timeout (ms)

# App Configuration
VITE_APP_NAME=Presidio Vietnamese Data Filter
VITE_APP_VERSION=1.0.0
```

### Setting in Different Environments

**Development:**
```bash
cp .env.example .env
# Edit .env with local values
```

**Docker:**
```bash
docker run -e VITE_API_URL=http://api:8000 presidio-frontend
```

**Netlify/Vercel:**
Set in project settings → Environment Variables

## Troubleshooting

### Issue: API Connection Failed

**Error:** "Failed to connect to API"

**Solutions:**
1. Ensure backend is running:
   ```bash
   curl http://localhost:8000/health
   ```

2. Check `VITE_API_URL` in `.env`

3. If backend on different machine:
   ```env
   VITE_API_URL=http://your-backend-ip:8000
   ```

4. Check CORS settings in backend config

### Issue: Port 5173 Already in Use

**Error:** "Port 5173 is already in use"

**Solutions:**
```bash
# Option 1: Use different port
npm run dev -- --port 5174

# Option 2: Kill process using port
# macOS/Linux
lsof -i :5173 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Issue: TypeScript Errors

**Error:** "Type 'x' is not assignable to type 'y'"

**Solutions:**
```bash
# Run type checker
npm run type-check

# Check src/types/index.ts for type definitions
# Update component types if needed
```

### Issue: Styles Not Applied

**Problem:** TailwindCSS styles not showing

**Solutions:**
1. Check `tailwind.config.ts` content paths
2. Ensure `index.css` is imported in `main.tsx`
3. Rebuild: `npm run build`

### Issue: Build Fails

**Error:** "Build failed"

**Solutions:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Check for errors
npm run type-check
npm run lint
```

### Issue: Hot Reload Not Working

**Problem:** Changes don't reflect in browser

**Solutions:**
1. Restart dev server: `npm run dev`
2. Clear browser cache (Ctrl+Shift+Delete)
3. Check file paths and imports
4. Verify Vite server is running on correct port

## Performance Optimization

### Build Optimization

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'api': ['axios'],
        }
      }
    }
  }
})
```

### Bundle Analysis

```bash
# Install
npm install -D vite-plugin-visualizer

# Add to vite.config.ts
import { visualizer } from 'vite-plugin-visualizer'

plugins: [visualizer()]

# Build and open analysis
npm run build
# Check dist/stats.html
```

## Security Checklist

- ✅ Never commit `.env` files with secrets
- ✅ Use environment variables for API URLs
- ✅ Validate input on backend (not frontend)
- ✅ Use HTTPS in production
- ✅ Set CORS properly on backend
- ✅ Update dependencies regularly
- ✅ Use Content Security Policy headers

## Support & Resources

- [Vite Docs](https://vitejs.dev)
- [React Docs](https://react.dev)
- [TypeScript Docs](https://www.typescriptlang.org)
- [TailwindCSS Docs](https://tailwindcss.com)
- [Axios Docs](https://axios-http.com)

---

**Last Updated:** 2024-01-15
**Status:** Production Ready ✅
