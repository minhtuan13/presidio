"""
Gunicorn configuration for production deployment

This file is used by Gunicorn when running the application in production.
Usage: gunicorn -c gunicorn_config.py app.main:app
"""

import multiprocessing
import os

# Server socket
bind = f"{os.getenv('HOST', '0.0.0.0')}:{os.getenv('PORT', 8000)}"
backlog = 2048

# Worker processes
workers = int(os.getenv('GUNICORN_WORKERS', multiprocessing.cpu_count() * 2 + 1))
worker_class = 'uvicorn.workers.UvicornWorker'
worker_connections = 1000
timeout = 30
keepalive = 2

# Logging
accesslog = os.getenv('ACCESS_LOG', '-')
errorlog = os.getenv('ERROR_LOG', '-')
loglevel = os.getenv('LOG_LEVEL', 'info')
access_log_format = '%(h)s %(l)s %(u)s %(t)s "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" %(D)s'

# Process naming
proc_name = 'presidio-vietnamese'

# Server mechanics
daemon = False
pidfile = '/tmp/gunicorn.pid'
umask = 0
user = None
group = None
tmp_upload_dir = None

# SSL (if needed)
# keyfile = '/path/to/keyfile'
# certfile = '/path/to/certfile'
# ssl_version = ssl.PROTOCOL_TLSv1_2
# cert_reqs = ssl.CERT_NONE
# ciphers = 'TLSv1'

# Application
pythonpath = '/app'
env = {
    'PYTHONUNBUFFERED': '1',
}

# Server hooks
def on_starting(server):
    """Called just before the master process is initialized."""
    print(f"Starting Presidio Vietnamese Data Filter with {workers} workers")

def on_exit(server):
    """Called just before exiting Gunicorn."""
    print("Shutting down Presidio Vietnamese Data Filter")
