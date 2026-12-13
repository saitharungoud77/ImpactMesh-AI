#!/bin/bash
# Runs ON the backend instance. Serves the built frontend with nginx on port 80 and forwards /api to the
# backend on 127.0.0.1:8000, so the app works without CloudFront (plain HTTP, port 80 opened by web_cidr).
# Usage: web.sh <docs-bucket> <region>   (the build is uploaded first to s3://<docs-bucket>/site/dist/)
set -euo pipefail
BUCKET="$1"
REGION="$2"
SITE=/usr/share/nginx/impactmesh

dnf install -y nginx
mkdir -p "$SITE"
aws s3 sync "s3://$BUCKET/site/dist/" "$SITE/" --region "$REGION" --delete

cat > /etc/nginx/nginx.conf <<'CONF'
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log;
pid /run/nginx.pid;
events { worker_connections 1024; }
http {
  include /etc/nginx/mime.types;
  default_type application/octet-stream;
  sendfile on;
  server_tokens off;
  gzip on;
  gzip_types text/css application/javascript application/json image/svg+xml;
  server {
    listen 80 default_server;
    root /usr/share/nginx/impactmesh;
    index index.html;
    client_max_body_size 25m;
    location /api/ {
      proxy_pass http://127.0.0.1:8000;
      proxy_http_version 1.1;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
      proxy_buffering off;
      proxy_read_timeout 300s;
    }
    location /assets/ { expires 30d; add_header Cache-Control "public, immutable"; }
    location / { try_files $uri /index.html; add_header Cache-Control "no-cache"; }
  }
}
CONF

nginx -t
systemctl enable nginx
systemctl restart nginx
curl -fsS http://127.0.0.1/api/health && echo "website ready on port 80"
