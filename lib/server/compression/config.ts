import { existsSync } from "node:fs"
import { join } from "node:path"

export type PdfBackendPreference = "auto" | "ghostscript" | "python"

const normalizePdfBackend = (value: string | undefined): PdfBackendPreference => {
  if (value === "ghostscript" || value === "python") {
    return value
  }
  return "auto"
}

const readPositiveInteger = (value: string | undefined, fallback: number) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

export const compressionConfig = {
  maxImageUploadBytes: 10 * 1024 * 1024,
  maxPdfUploadBytes: 100 * 1024 * 1024,
  maxImageTargetBytes: 10 * 1024 * 1024,
  maxPdfTargetBytes: 100 * 1024 * 1024,
  apiRateLimit: {
    windowMs: 60 * 1000,
    imageRequestsPerWindow: 20,
    pdfRequestsPerWindow: 6,
  },
  pdfCompression: {
    totalTimeoutMs: readPositiveInteger(process.env.PDF_TOTAL_TIMEOUT_MS, 240 * 1000),
    externalCommandTimeoutMs: readPositiveInteger(process.env.PDF_COMMAND_TIMEOUT_MS, 120 * 1000),
  },
  pdfBackendPreference: normalizePdfBackend(process.env.PDF_COMPRESSION_BACKEND),
  pythonPdfBinary:
    process.env.PYTHON_PDF_BINARY ?? join(process.cwd(), ".venv-pdf", "bin", "python"),
  pythonPdfScriptPath:
    process.env.PYTHON_PDF_SCRIPT ?? join(process.cwd(), "scripts", "compress_pdf.py"),
  ghostscriptBinaryCandidates: [
    process.env.GHOSTSCRIPT_BINARY,
    "/opt/homebrew/bin/gs",
    "/usr/local/bin/gs",
    "gs",
  ].filter(Boolean) as string[],
}

export const getRuntimeCompressionCapabilities = () => ({
  hasPythonPdfBackend:
    existsSync(compressionConfig.pythonPdfBinary) && existsSync(compressionConfig.pythonPdfScriptPath),
  hasBundledPdfScript: existsSync(compressionConfig.pythonPdfScriptPath),
})
