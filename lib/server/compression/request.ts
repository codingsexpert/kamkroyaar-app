import { compressionConfig } from "@/lib/server/compression/config"

export function parseCompressionRequest(
  formData: FormData,
  opts: {
    allowedTypes: string[]
    allowedExtensions?: string[]
    maxTargetBytes: number
    maxFileBytes: number
  }
) {
  const file = formData.get("file")
  const targetBytes = Number(formData.get("targetBytes"))

  if (!(file instanceof File)) {
    throw new Error("Missing file")
  }

  const fileName = file.name.toLowerCase()
  const hasAllowedType = opts.allowedTypes.includes(file.type)
  const hasAllowedExtension = opts.allowedExtensions?.some((extension) => fileName.endsWith(extension)) ?? false

  if (!hasAllowedType && !hasAllowedExtension) {
    throw new Error("Unsupported file type")
  }

  if (file.size <= 0 || file.size > opts.maxFileBytes) {
    throw new Error("File is too large")
  }

  if (!Number.isFinite(targetBytes) || targetBytes <= 0 || targetBytes > opts.maxTargetBytes) {
    throw new Error("Invalid target size")
  }

  return {
    file,
    targetBytes,
  }
}

export const compressionLimits = {
  imageUploadBytes: compressionConfig.maxImageUploadBytes,
  pdfUploadBytes: compressionConfig.maxPdfUploadBytes,
  imageTargetBytes: compressionConfig.maxImageTargetBytes,
  pdfTargetBytes: compressionConfig.maxPdfTargetBytes,
}
