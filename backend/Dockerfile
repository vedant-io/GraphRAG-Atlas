# Backend Dockerfile optimized for Dokploy/Production
FROM python:3.12-slim

WORKDIR /app

# Copy requirements first for better caching
# Note: Context is now the backend/ directory
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy the rest of the backend
COPY . .

EXPOSE 8010

# Use uvicorn with production-ready flags
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8010", "--proxy-headers", "--forwarded-allow-ips", "*"]
