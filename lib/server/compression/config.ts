import { existsSync } from "node:fs"
import { join } from "node:path"

export type PdfBackendPreference = "auto" | "ghostscript" | "python"

const normalizePdfBackend = (value: string | undefined): PdfBackendPreference => {
  if (value === "ghostscript" || value === "python") {
    return value
  }
  return "auto"
}

export const compressionConfig = {
  maxImageUploadBytes: 10 * 1024 * 1024,
  maxPdfUploadBytes: 100 * 1024 * 1024,
  maxImageTargetBytes: 10 * 1024 * 1024,
  maxPdfTargetBytes: 100 * 1024 * 1024,
  apiRateLimit: {
    windowMs: 60 * 1000,
    imageRequestsPerWindow: 20,
    pdfRequestsPerWindow: 10,
  },
  pdfCompression: {
    totalTimeoutMs: 45 * 1000,
    externalCommandTimeoutMs: 15 * 1000,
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
