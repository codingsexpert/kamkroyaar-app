# KamKroYaar

An all-in-one web toolkit for PDF and image processing built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **TypeScript**.

**Live Demo:** https://kamkroyaar-app-five.vercel.app

---

## Features

### PDF Tools
- **PDF Compressor** (`/pdf-compressor`) — Compress PDFs to exact target sizes (`500KB`, `1MB`, `2MB`, `5MB`, `10MB`, `20MB`, `50MB`) using Ghostscript, Python (`PyMuPDF` + `Pillow`) fallback, or client-side raster fallback
- **Merge & Split PDF** (`/merge-pdf`, `/split-pdf`)
- **Organize & Rotate PDF** (`/organize-pdf`, `/rotate-pdf`)
- **Protect & Unlock PDF** (`/protect-pdf`, `/unlock-pdf`)
- **Watermark, Page Numbers & Sign PDF** (`/watermark-pdf`, `/page-numbers-pdf`, `/sign-pdf`)
- **Conversions** — PDF to JPG (`/pdf-to-jpg`), JPG to PDF (`/jpg-to-pdf`), PDF to Word (`/pdf-to-word`)

### Image Tools
- **Image Compressor** (`/image-compressor`) — Server-side compression powered by `sharp` with target-size presets (`50KB`, `100KB`, `200KB`, `500KB`, `1MB`, `2MB`, `5MB`)
- **Convert Image** (`/convert-image`)
- **Image Upscaler** (`/image-upscaler`)
- **Image to Text (OCR)** (`/image-to-text`) — Powered by `tesseract.js`
- **Passport Photo Maker** (`/passport-photo-maker`) & **SSC Photo Resizer** (`/ssc-photo-resizer`)

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, Radix UI, Lucide Icons, Sonner
- **Processing:** `sharp`, `pdf-lib`, `pdfjs-dist`, `muhammara`, `docx`, `tesseract.js`, `browser-image-compression`
- **Optional Server Backends:** Ghostscript + Python (`PyMuPDF` / `Pillow`) for PDF compression

---

## Getting Started

### Prerequisites
- Node.js `22+`
- `pnpm` (`10.x`)
- _(Optional)_ Python 3 + Ghostscript for full server-side PDF compression

### Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/codingsexpert/kamkroyaar-app.git
   cd kamkroyaar-app
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Optional PDF Python fallback setup:
   ```bash
   pnpm setup:pdf-python
   ```

4. **Run the development server**
   ```bash
   pnpm dev
   ```
   The app will be available at http://localhost:8080.

---

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start Next.js dev server on port `8080` |
| `pnpm build` | Build production bundle |
| `pnpm start` | Start production server on port `8080` |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm setup:pdf-python` | Create `.venv-pdf` and install `requirements-pdf.txt` |

---

## API Routes

- `POST /api/compress/image` — Compress images via `sharp`
- `POST /api/compress/pdf` — Compress PDFs via configured backend
- `GET /api/compress/capabilities` — Inspect available server compression backends
- `POST /api/protect-pdf` / `POST /api/unlock-pdf` — Password protect or unlock PDFs
- `POST /api/contact` — Contact form handler
- `GET /api/health` — Health check endpoint

---

## Documentation

Additional deployment and architecture guides in this repository:
- [PRODUCT_ARCHITECTURE.md](./PRODUCT_ARCHITECTURE.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)
- [FULL_DEPLOY_FLOW.md](./FULL_DEPLOY_FLOW.md)
- [NGINX_SETUP.md](./NGINX_SETUP.md)
- [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)
- [ADS_SETUP.md](./ADS_SETUP.md)
