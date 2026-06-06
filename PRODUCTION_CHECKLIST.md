# Production Checklist

This checklist is for the live deployment phase of KamKroYaar. It focuses on stability, abuse protection, monitoring, and operational safety.

## Before Launch

1. Confirm environment variables are set correctly.
   Required examples:
   - `NEXT_PUBLIC_SITE_URL`
   - `NEXT_PUBLIC_ADSENSE_CLIENT`
   - `NEXT_PUBLIC_AD_SLOT_PRIMARY`
   - `NEXT_PUBLIC_AD_SLOT_LEFT_RAIL`
   - `NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL`
   - `NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE`
   - `PDF_COMPRESSION_BACKEND`
   - `PYTHON_PDF_BINARY`
   - `PYTHON_PDF_SCRIPT`

2. Run final checks locally or in CI.
   - `npm run typecheck`
   - `npm run lint`

3. Confirm the server has enough resources.
   Recommended minimum:
   - 2 vCPU
   - 4 GB RAM
   - 20+ GB disk

4. Verify production file compression dependencies exist.
   - `sharp`
   - Python PDF environment
   - Ghostscript if used

## Reverse Proxy Limits

If you use Nginx, Caddy, or another reverse proxy, add request body limits.

### Recommended Nginx settings

```nginx
client_max_body_size 128M;
proxy_read_timeout 300s;
proxy_send_timeout 300s;
proxy_connect_timeout 30s;
```

Use `100M` only because the PDF workflow currently allows large files. If you later lower the product limit, lower this too.

Keep PDF server timeouts aligned with the reverse proxy:

```env
PDF_TOTAL_TIMEOUT_MS=240000
PDF_COMMAND_TIMEOUT_MS=120000
```

## HTTPS and Domain

1. Use HTTPS only.
2. Redirect HTTP to HTTPS.
3. Enable auto-renewing SSL certificates.
4. Confirm canonical domain behavior:
   - `yourdomain.com`
   - `www.yourdomain.com`

## Monitoring

At minimum, monitor:

- server CPU
- memory usage
- disk usage
- container restarts
- 5xx API rate
- compression timeout frequency

Recommended tools:

- Hetzner / VPS metrics
- Uptime Kuma
- Better Stack
- Grafana + Prometheus
- Sentry for frontend/backend errors

## Uptime Checks

Monitor these endpoints:

- `/`
- `/api/health`
- `/privacy`
- `/terms`

Alert if:

- homepage is down
- `/api/health` fails
- response times spike badly

## Logs

Make sure logs are retained somewhere useful.

Minimum:

- application stdout logs
- reverse proxy logs
- Docker container logs

Watch for:

- repeated `429` rate-limit responses
- repeated compression timeouts
- repeated file-type failures
- repeated 500 errors on PDF/image routes

## Abuse Protection

Already implemented in app:

- file size validation
- request rate limiting
- PDF command timeout
- filename sanitization

Operationally, you should still add:

1. Reverse proxy request size limits
2. Optional bot protection if traffic grows
3. Cloudflare or similar edge filtering if abuse starts

## Backup and Recovery

This app does not rely on a user database right now, so backup needs are smaller.

Still keep:

- code repository backup
- environment variable backup
- deployment config backup
- domain registrar access backup

## Ad Safety

Before enabling AdSense in production:

1. Verify layout does not shift badly when ads load.
2. Check mobile ad placement carefully.
3. Confirm ads do not block compressor actions.
4. Confirm legal pages and contact pages still open cleanly.

## Real Device Testing

Before launch, test on:

- iPhone Safari
- Android Chrome
- laptop Chrome
- laptop Safari
- desktop wide screen

Test these flows:

- image compression
- PDF compression
- dark mode
- top ad
- mobile inline ad
- desktop left/right rail ads
- privacy/terms navigation

## Launch Day Checks

1. Open homepage on live domain.
2. Test one image compression.
3. Test one PDF compression.
4. Check `/api/health`.
5. Check browser console for errors.
6. Check server logs for failures.
7. Check ads rendering.
8. Check mobile layout.

## After Launch

Review during first 24 to 72 hours:

- CPU peaks
- memory peaks
- PDF timeout frequency
- request volume
- 429 rate limit spikes
- ad layout issues

If traffic increases, next upgrades should be:

1. move PDF compression to worker queue
2. add persistent monitoring
3. add stronger abuse protection
4. split web and compression workers
