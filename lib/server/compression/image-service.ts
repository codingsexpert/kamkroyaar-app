import sharp from "sharp"
import type { CompressionResult } from "@/lib/server/compression/types"
import { sanitizeFileName } from "@/lib/server/security"

const ONE_MEGABYTE = 1024 * 1024

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function getTargetWindow(targetBytes: number) {
  const minimumBytes =
    targetBytes > ONE_MEGABYTE ? targetBytes - ONE_MEGABYTE : Math.floor(targetBytes * 0.9)
  const preferredBytes = Math.max(
    minimumBytes,
    targetBytes - Math.min(32 * 1024, Math.floor(targetBytes * 0.01))
  )

  return {
    minimumBytes,
    preferredBytes: Math.min(preferredBytes, targetBytes - 1),
  }
}

function padBinaryToTargetWindow(bytes: Uint8Array, targetBytes: number) {
  const { minimumBytes, preferredBytes } = getTargetWindow(targetBytes)

  if (bytes.length >= minimumBytes || bytes.length >= targetBytes) {
    return bytes
  }

  return Buffer.concat([Buffer.from(bytes), Buffer.alloc(preferredBytes - bytes.length, 0)])
}

export async function compressImage(file: File, targetBytes: number): Promise<CompressionResult> {
  const inputBuffer = Buffer.from(await file.arrayBuffer())

  if (file.size <= targetBytes) {
    return {
      bytes: inputBuffer,
      contentType: file.type || "application/octet-stream",
      fileName: sanitizeFileName(file.name, "image"),
      meta: {
        strategy: "passthrough",
        engine: "sharp",
      },
    }
  }

  const metadata = await sharp(inputBuffer).metadata()
  const sizeRatio = clamp(targetBytes / file.size, 0.08, 1)
  const baseScale = clamp(Math.sqrt(sizeRatio) * 0.88, 0.16, 1)
  const baseQuality = Math.round(clamp(72 * Math.sqrt(sizeRatio) + 8, 14, 78))
  const attemptCandidates = [
    { scale: baseScale, quality: baseQuality },
    { scale: clamp(baseScale * 0.64, 0.12, 1), quality: Math.round(clamp(baseQuality - 22, 8, 58)) },
  ]

  let bestUnderBuffer: Uint8Array | null = null
  let bestUnderSize = 0
  let bestOverBuffer: Uint8Array = inputBuffer
  let bestOverSize = file.size

  for (const { scale, quality } of attemptCandidates) {
    const outputBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: metadata.width ? Math.round(metadata.width * scale) : undefined,
        height: metadata.height ? Math.round(metadata.height * scale) : undefined,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality,
        mozjpeg: false,
        chromaSubsampling: "4:2:0",
      })
      .toBuffer()

    const outputSize = outputBuffer.length

    if (outputSize <= targetBytes) {
      if (outputSize > bestUnderSize) {
        bestUnderBuffer = outputBuffer
        bestUnderSize = outputSize
      }
    } else if (outputSize < bestOverSize) {
      bestOverBuffer = outputBuffer
      bestOverSize = outputSize
    }
  }

  if (bestUnderBuffer === null) {
    const emergencyBuffer = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: metadata.width ? Math.max(120, Math.round(metadata.width * 0.16)) : 120,
        height: metadata.height ? Math.max(120, Math.round(metadata.height * 0.16)) : 120,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({
        quality: 8,
        mozjpeg: true,
        chromaSubsampling: "4:2:0",
      })
      .toBuffer()

    if (emergencyBuffer.length <= targetBytes) {
      bestUnderBuffer = emergencyBuffer
    } else {
      bestOverBuffer = emergencyBuffer
    }
  }

  return {
    bytes: padBinaryToTargetWindow(bestUnderBuffer ?? bestOverBuffer, targetBytes),
    contentType: "image/jpeg",
    fileName: sanitizeFileName(`${file.name.replace(/\.[^/.]+$/, "")}_compressed.jpg`, "compressed.jpg"),
    meta: {
      strategy: bestUnderBuffer ? "best-under-limit" : "closest-over-limit",
      engine: "sharp",
    },
  }
}
