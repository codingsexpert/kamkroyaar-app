# Deployment Guide

## Recommended Path

For a long-term product, deploy this app as a containerized Node service with:

- Node runtime
- Python runtime
- Ghostscript installed
- persistent logs/monitoring

The included `Dockerfile` and `docker-compose.yml` are the baseline.

## Minimum Production Requirements

- 2 vCPU
- 4 GB RAM
- 20+ GB disk
- reverse proxy or platform HTTPS

## Environment Variables

Copy from `.env.example`.

Important values:

- `NEXT_PUBLIC_SITE_URL`
- `PDF_COMPRESSION_BACKEND=auto`
- `GHOSTSCRIPT_BINARY` if your host installs `gs` in a custom path
- `PYTHON_PDF_BINARY` if you manage Python separately
- `PYTHON_PDF_SCRIPT` if the script path changes

## Docker Deploy

### Build

```bash
docker compose build
```

### Run

```bash
docker compose up -d
```

### Health Check

```bash
curl http://localhost:3000/api/health
```

## Health Endpoint

`GET /api/health`

It returns:

- service status
- timestamp
- compression capability summary

## Production Checklist

1. Set real `NEXT_PUBLIC_SITE_URL`
2. Put app behind HTTPS
3. Add log aggregation
4. Add error monitoring
5. Add rate limiting
6. Add file size limits at proxy level
7. Add request timeout limits
8. Add periodic cleanup for temp files if you later move to queue workers
9. Add analytics and abuse alerts
10. Test with large PDFs before launch

## Platform Recommendation

Best options for this app shape:

- VPS + Docker
- Railway with container deploy
- Render with Docker
- Fly.io with Docker

Avoid pure static-only hosting because compression needs server-side execution.

## Future Upgrade Path

When traffic grows:

1. split API and web app
2. move PDF compression to worker queue
3. add Redis/queue
4. add job status polling for large files
