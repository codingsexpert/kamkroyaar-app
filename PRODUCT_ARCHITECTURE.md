# Product Architecture

## Goal

Turn the current compressor into a long-lived product that is:

- deployable on real servers
- consistent across iPhone, Android, macOS, and Windows
- explicit about compression engines and fallbacks
- maintainable without local-machine-only hacks

## Current Architecture

### Frontend

- `components/image-compressor.tsx`
- `components/pdf-compressor.tsx`

The UI uploads files directly to API routes and displays progress locally.

### API Layer

- `app/api/compress/image/route.ts`
- `app/api/compress/pdf/route.ts`
- `app/api/compress/capabilities/route.ts`

These routes validate inputs and return compression metadata headers.

### Compression Services

- `lib/server/compression/image-service.ts`
- `lib/server/compression/pdf-service.ts`
- `lib/server/compression/config.ts`
- `lib/server/compression/request.ts`

This layer isolates deploy/runtime assumptions from UI code.

## Compression Engine Strategy

### Images

- Primary engine: `sharp`
- Runs fully server-side
- Deployable in normal Node server environments

### PDFs

Order of preference:

1. `ghostscript`
2. Python fallback using `PyMuPDF + Pillow`
3. client raster fallback in UI if server-side path fails

The server tries to keep the output at or below the requested size and as close as possible to the user target.

## Environment Variables

### Optional

- `PDF_COMPRESSION_BACKEND=auto|ghostscript|python`
- `PYTHON_PDF_BINARY=/path/to/python`
- `PYTHON_PDF_SCRIPT=/path/to/compress_pdf.py`
- `GHOSTSCRIPT_BINARY=/path/to/gs`

### Default behavior

- `auto` tries Ghostscript first, then Python fallback

## Deployment Recommendation

For a real product, prefer:

- Dockerized Node server
- Python runtime available
- Ghostscript installed in the container/server

The included `Dockerfile` is the current production baseline.

## Next Product Steps

1. Add upload/job logging and structured error reporting
2. Add rate limiting per IP/session
3. Add background job mode for large PDFs
4. Add server metrics and health checks
5. Add persistent queue/worker separation when traffic grows
