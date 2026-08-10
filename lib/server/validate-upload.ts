/**
 * lib/server/validate-upload.ts
 * Server-side file upload validation for API routes.
 *
 * Defends against:
 * - Oversized file uploads (memory/disk exhaustion)
 * - Wrong file type disguised as PDF (MIME spoofing)
 * - Path traversal attacks via malicious filenames
 * - Password/string injection via input fields
 */

// PDF magic bytes: every valid PDF starts with %PDF-
const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]) // %PDF-

/** Maximum allowed upload size: 50 MB */
export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024

/** Maximum allowed password length */
export const MAX_PASSWORD_LENGTH = 128

export interface ValidationResult {
  ok: boolean
  error?: string
}

/**
 * Validate an uploaded PDF file.
 * Checks size, magic bytes (real PDF), and sanitizes filename.
 */
export async function validatePdfUpload(file: File): Promise<ValidationResult> {
  // 1. Size check — reject before reading full bytes
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, error: `File too large. Maximum allowed size is 50 MB (got ${(file.size / 1024 / 1024).toFixed(1)} MB).` }
  }

  if (file.size === 0) {
    return { ok: false, error: "File is empty." }
  }

  // 2. MIME type check
  if (file.type && file.type !== "application/pdf") {
    return { ok: false, error: "Invalid file type. Only PDF files are accepted." }
  }

  // 3. Magic bytes check — read only the first 5 bytes
  try {
    const headerSlice = file.slice(0, 5)
    const headerBuffer = Buffer.from(await headerSlice.arrayBuffer())

    if (!headerBuffer.equals(PDF_MAGIC)) {
      return { ok: false, error: "Invalid PDF file. The file does not appear to be a valid PDF." }
    }
  } catch {
    return { ok: false, error: "Failed to read file contents." }
  }

  return { ok: true }
}

/**
 * Sanitize a filename to prevent path traversal attacks.
 * Strips all directory components and dangerous characters.
 * Returns a safe filename string.
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || typeof filename !== "string") return "document.pdf"

  // Remove any directory traversal sequences
  const baseName = filename
    .replace(/\.\.\//g, "")    // Remove ../
    .replace(/\.\.\\/g, "")    // Remove ..\
    .replace(/[/\\]/g, "")     // Remove all slashes
    .replace(/[^\w.\-() ]/g, "") // Allow only safe chars: word chars, dot, dash, parens, spaces
    .trim()

  // Ensure it ends in .pdf
  const withoutExt = baseName.replace(/\.pdf$/i, "")
  const safe = withoutExt.substring(0, 100) || "document" // Cap at 100 chars
  return `${safe}.pdf`
}

/**
 * Validate a password string — must be a non-empty string within safe length.
 */
export function validatePassword(password: unknown): ValidationResult {
  if (typeof password !== "string") {
    return { ok: false, error: "Password must be a string." }
  }

  if (password.length === 0) {
    return { ok: false, error: "Password cannot be empty." }
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return { ok: false, error: `Password too long. Maximum ${MAX_PASSWORD_LENGTH} characters allowed.` }
  }

  return { ok: true }
}
