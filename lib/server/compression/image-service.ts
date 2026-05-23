import sharp from "sharp"
import type { CompressionResult } from "@/lib/server/compression/types"
import { sanitizeFileName } from "@/lib/server/security"

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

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
  const maxDimension = Math.max(metadata.width ?? 2048, metadata.height ?? 2048)
  const sizeRatio = clamp(targetBytes / file.size, 0.08, 1)
  const baseScale = clamp(Math.sqrt(sizeRatio) * 1.08, 0.55, 1)
  const scaleCandidates = Array.from(
    new Set(
      [1, baseScale, clamp(baseScale * 0.92, 0.45, 1), clamp(baseScale * 0.8, 0.35, 1), 0.32, 0.26, 0.2].map(
        (value) => Number(value.toFixed(2))
      )
    )
  ).sort((a, b) => b - a)

  let bestUnderBuffer: Uint8Array | null = null
  let bestUnderSize = 0
  let bestOverBuffer: Uint8Array = inputBuffer
  let bestOverSize = file.size

  for (const scale of scaleCandidates) {
    const targetMaxDimension = Math.max(320, Math.round(maxDimension * scale))
    let lowQuality = 10
    let highQuality = Math.round(clamp(92 * Math.sqrt(sizeRatio) + 8, 28, 92))

    for (let attempt = 0; attempt < 8; attempt++) {
      const quality = Math.round((lowQuality + highQuality) / 2)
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
          mozjpeg: true,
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

      if (outputSize <= targetBytes && outputSize >= targetBytes * 0.99) {
        return {
          bytes: outputBuffer,
          contentType: "image/jpeg",
          fileName: sanitizeFileName(`${file.name.replace(/\.[^/.]+$/, "")}_compressed.jpg`, "compressed.jpg"),
          meta: {
            strategy: "target-under-limit",
            engine: "sharp",
          },
        }
      }

      if (outputSize > targetBytes) {
        highQuality = Math.max(lowQuality + 2, quality - 4)
      } else {
        lowQuality = Math.min(highQuality - 2, quality + 4)
      }
    }

    if (targetMaxDimension <= 320) {
      break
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
    bytes: bestUnderBuffer ?? bestOverBuffer,
    contentType: "image/jpeg",
    fileName: sanitizeFileName(`${file.name.replace(/\.[^/.]+$/, "")}_compressed.jpg`, "compressed.jpg"),
    meta: {
      strategy: bestUnderBuffer ? "best-under-limit" : "closest-over-limit",
      engine: "sharp",
    },
  }
}
