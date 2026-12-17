<div align="center">

# 🛠️ KamKroYaar

**All-in-One PDF & Image Processing Toolkit — Fast, Clean & Production-Ready**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://kamkroyaar-app-five.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![pnpm](https://img.shields.io/badge/pnpm-10.0-F69220?style=for-the-badge&logo=pnpm&logoColor=white)](https://pnpm.io/)

🔗 **Live App:** [kamkroyaar-app-five.vercel.app](https://kamkroyaar-app-five.vercel.app)

</div>

---

## 🧰 Tech Stack & Libraries Used

| Category | Technology / Package | Purpose |
| :--- | :--- | :--- |
| ⚡ **Framework** | `next` (`16.2.6`), `react` (`19`), `typescript` | App Router, Turbopack, SSR & API routes |
| 🎨 **Styling & UI** | `tailwindcss` (`v4`), `tw-animate-css`, `clsx`, `tailwind-merge` | Utility-first styling & animations |
| 🧩 **UI Components** | `@radix-ui/*`, `cmdk`, `vaul`, `sonner`, `embla-carousel-react` | Accessible dialogs, drawers, toasts & carousels |
| 🎯 **Icons** | `lucide-react` | Consistent vector icons across all tools |
| 🖼️ **Image Engine** | `sharp`, `browser-image-compression`, `react-dropzone` | Server & client image compression, resizing & conversion |
| 📄 **PDF Engine** | `pdf-lib`, `pdfjs-dist`, `muhammara`, `docx` | Merge, split, rotate, watermark, sign, protect/unlock & PDF-to-Word |
| 🔍 **OCR & Data** | `tesseract.js`, `recharts` | Image-to-text OCR & analytics charts |
| 📝 **Forms & Validation** | `react-hook-form`, `zod`, `@hookform/resolvers` | Type-safe forms & schema validation |
| ☁️ **Backend & Infra** | `@supabase/ssr`, `@supabase/supabase-js`, `@vercel/analytics` | Auth/DB client, analytics & Vercel deployment |
| 🐍 **PDF Fallback** | Ghostscript + Python (`requirements-pdf.txt`) | High-ratio server-side PDF compression fallback |

---

## ✨ Features

### 📄 PDF Tools
| Tool | Route | Description |
| :--- | :--- | :--- |
| 🗜️ **PDF Compressor** | `/pdf-compressor` | Compress PDFs to target sizes (`500KB`, `1MB`, `2MB`, `5MB`, `10MB`, `20MB`, `50MB`) |
| ➕ **Merge PDF** | `/merge-pdf` | Combine multiple PDFs into one |
| ✂️ **Split PDF** | `/split-pdf` | Extract pages or split a PDF |
| 🗂️ **Organize PDF** | `/organize-pdf` | Reorder, delete, or arrange PDF pages |
| 🔄 **Rotate PDF** | `/rotate-pdf` | Rotate PDF pages |
| 🔢 **Page Numbers** | `/page-numbers-pdf` | Add page numbering to PDFs |
| 💧 **Watermark PDF** | `/watermark-pdf` | Stamp text/image watermarks |
| ✍️ **Sign PDF** | `/sign-pdf` | Add signatures to PDF documents |
| 🔒 **Protect / Unlock** | `/protect-pdf`, `/unlock-pdf` | Add or remove PDF password protection |
| 🔁 **PDF Converters** | `/pdf-to-jpg`, `/jpg-to-pdf`, `/pdf-to-word` | Convert between PDF, JPG, and Word (`.docx`) |

### 🖼️ Image Tools
| Tool | Route | Description |
| :--- | :--- | :--- |
| 🗜️ **Image Compressor** | `/image-compressor` | Compress images to target sizes (`50KB`, `100KB`, `200KB`, `500KB`, `1MB`, `2MB`, `5MB`) |
| 🔁 **Convert Image** | `/convert-image` | Convert between image formats |
| 📈 **Image Upscaler** | `/image-upscaler` | Upscale image resolution |
| 🔤 **Image to Text (OCR)** | `/image-to-text` | Extract text from images using `tesseract.js` |
| 🪪 **Passport Photo Maker** | `/passport-photo-maker` | Create standard passport-size photos |
| 📐 **SSC Photo Resizer** | `/ssc-photo-resizer` | Resize photos for SSC exam forms |

---

## 📁 Project Structure

```text
kamkroyaar-app/
├── app/                      # Next.js App Router pages & API routes
│   ├── api/
│   │   ├── compress/         # Image, PDF & capabilities endpoints
│   │   ├── protect-pdf/      # PDF password protection API
│   │   ├── unlock-pdf/       # PDF unlock API
│   │   ├── contact/          # Contact form API
│   │   └── health/           # Health check endpoint
│   ├── pdf-compressor/       # Tool pages (PDF & Image routes)
│   ├── image-compressor/
│   └── ...
├── components/               # Reusable UI & tool components
├── hooks/                    # Custom React hooks
├── lib/                      # Server compression services & utilities
├── public/                   # Static assets
├── styles/                   # Global stylesheets
├── Dockerfile                # Production container setup
├── docker-compose.yml        # Container orchestration
├── next.config.mjs           # Next.js configuration
├── package.json              # Dependencies & scripts
└── requirements-pdf.txt      # Optional Python PDF compression deps
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `22+`
- **pnpm** `10.x`
- _(Optional)_ **Python 3** & **Ghostscript** for server-side PDF compression

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/codingsexpert/kamkroyaar-app.git
cd kamkroyaar-app

# 2. Install dependencies
pnpm install

# 3. Configure environment variables
cp .env.example .env.local

# 4. (Optional) Setup Python PDF fallback
pnpm setup:pdf-python

# 5. Start development server
pnpm dev
```

Open **http://localhost:8080** in your browser.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start Next.js dev server (`0.0.0.0:8080`) |
| `pnpm dev:https` | Start dev server with experimental HTTPS |
| `pnpm build` | Build production bundle |
| `pnpm start` | Start production server (`0.0.0.0:8080`) |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `pnpm setup:pdf-python` | Create `.venv-pdf` and install `requirements-pdf.txt` |

---

## 📚 Additional Docs

- 🏗️ [PRODUCT_ARCHITECTURE.md](./PRODUCT_ARCHITECTURE.md)
- 🚢 [DEPLOYMENT.md](./DEPLOYMENT.md)
- 🔄 [FULL_DEPLOY_FLOW.md](./FULL_DEPLOY_FLOW.md)
- 🌐 [NGINX_SETUP.md](./NGINX_SETUP.md)
- ✅ [PRODUCTION_CHECKLIST.md](./PRODUCTION_CHECKLIST.md)
- 📢 [ADS_SETUP.md](./ADS_SETUP.md)
