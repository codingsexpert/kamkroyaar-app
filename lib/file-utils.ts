export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"]
  const maxSize = 10 * 1024 * 1024 // 10MB

  if (!validTypes.includes(file.type)) {
    return { 
      valid: false, 
      error: `"${file.name}" ka format support nahi hai. Sirf JPEG, PNG, WebP, GIF allowed.` 
    }
  }

  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `"${file.name}" 10MB se bada hai.` 
    }
  }

  if (file.size === 0) {
    return { 
      valid: false, 
      error: `"${file.name}" empty file hai.` 
    }
  }

  return { valid: true }
}

export function validatePdfFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 100 * 1024 * 1024 // 100MB

  if (file.type !== "application/pdf") {
    return { 
      valid: false, 
      error: `"${file.name}" PDF nahi hai.` 
    }
  }

  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `"${file.name}" 100MB se bada hai.` 
    }
  }

  if (file.size === 0) {
    return { 
      valid: false, 
      error: `"${file.name}" empty file hai.` 
    }
  }

  return { valid: true }
}

export function generateUniqueId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
