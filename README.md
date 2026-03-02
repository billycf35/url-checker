# 🔗 URL Checker

Simple URL checker API for **n8n HTTP Request** node integration.  
Built with Node.js + TypeScript + Express. Docker ready.

## Response Format

```json
{
  "url": "https://example.com",
  "status": 200,
  "ok": true,
  "redirect": false,
  "finalUrl": "https://example.com",
  "responseTime": 123
}
```

## Quick Start

### Docker (Recommended)

```bash
docker compose up -d
```

### Local Development

```bash
npm install
npm run dev
```

Server runs on `http://localhost:3000`

## API Endpoints

### Check Single URL

```
GET /check?url=https://example.com
```

### Check Multiple URLs

```
POST /check
Content-Type: application/json

{
  "urls": [
    "https://example.com",
    "https://google.com"
  ]
}
```

### Health Check

```
GET /health
```

## n8n Integration

1. Add **HTTP Request** node
2. Set method to `GET`
3. URL: `http://url-checker:3000/check?url={{ $json.url }}`
4. If using Docker, make sure both n8n and url-checker are on the same Docker network

### Docker Network Setup

```yaml
# docker-compose.yml (your n8n setup)
services:
  n8n:
    # ... your n8n config
    networks:
      - shared

  url-checker:
    build: ./url-checker
    ports:
      - "3000:3000"
    networks:
      - shared

networks:
  shared:
    driver: bridge
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT`   | `3000`  | Server port |
