# Frontend Dockerfile - Multi-stage build
FROM node:20-alpine as build

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source
COPY . .

# Set VITE_API_BASE_URL to empty string so it uses relative paths (current origin)
# This is the most flexible way for Dokploy/Production
ARG VITE_API_BASE_URL=""
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

RUN npm run build

# Production stage
FROM nginx:stable-alpine

# Use this to point to your backend service (internal or external)
# In Dokploy stack, this would be http://backend:8010
ARG BACKEND_URL=http://localhost:8010
ENV BACKEND_URL=$BACKEND_URL

# Copy build output to nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Custom nginx config
# This is the most robust way for Dokploy.
# 1. Handles React Router (try_files)
# 2. Proxies any request to /api/... to the same path on the backend
RUN echo 'server { \
    listen 3030; \
    client_max_body_size 100M; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html; \
        try_files $uri $uri/ /index.html; \
    } \
    location /api { \
        proxy_pass '"$BACKEND_URL"'; \
        proxy_set_header Host $host; \
        proxy_set_header X-Real-IP $remote_addr; \
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; \
        proxy_set_header X-Forwarded-Proto $scheme; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 3030

CMD ["nginx", "-g", "daemon off;"]
