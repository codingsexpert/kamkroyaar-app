import { tmpdir } from "node:os"
import { join } from "node:path"
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises"
import { execFile as execFileCallback } from "node:child_process"
import { promisify } from "node:util"
import { compressionConfig, getRuntimeCompressionCapabilities } from "@/lib/server/compression/config"
import { createDeadline, ensureDeadline } from "@/lib/server/compression/deadline"
import { sanitizeFileName } from "@/lib/server/security"
import type { CompressionCapabilities, CompressionResult } from "@/lib/server/compression/types"

const execFile = promisify(execFileCallback)

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

async function ensureCleanDir(dir: string) {
  await rm(dir, { recursive: true, force: true })
}

async function resolveGhostscriptPath() {
  for (const candidate of compressionConfig.ghostscriptBinaryCandidates) {
    try {
      await execFile(candidate, ["--version"])
      return candidate
    } catch {
      continue
    }
  }

  throw new Error("Ghostscript not installed")
}

async function compressWithGhostscript(
  inputPath: string,
  outputPath: string,
  originalSize: number,
  targetBytes: number,
  deadlineAt: number
) {
  const gsPath = await resolveGhostscriptPath()
  const sizeRatio = clamp(targetBytes / originalSize, 0.08, 1)
  const dpiCandidates = Array.from(
    new Set([
      Math.round(clamp(144 * Math.sqrt(sizeRatio) + 24, 60, 144)),
      Math.round(clamp(120 * Math.sqrt(sizeRatio) + 12, 54, 120)),
      Math.round(clamp(96 * Math.sqrt(sizeRatio), 48, 96)),
      36,
      24,
    ])
  ).sort((a, b) => b - a)
  const qualityCandidates = Array.from(
    new Set([
      Math.round(clamp(88 * Math.sqrt(sizeRatio) + 8, 40, 90)),
      Math.round(clamp(72 * Math.sqrt(sizeRatio) + 4, 32, 76)),
      Math.round(clamp(58 * Math.sqrt(sizeRatio), 26, 62)),
      18,
      12,
    ])
  ).sort((a, b) => b - a)

  let bestUnderPath: string | null = null
  let bestUnderSize = 0
  let bestOverPath = inputPath
  let bestOverSize = originalSize

  for (const dpi of dpiCandidates) {
    for (const quality of qualityCandidates) {
      ensureDeadline(deadlineAt, "PDF compression timed out")
      const attemptPath = join(tmpdir(), `kamkro-gs-${dpi}-${quality}-${Date.now()}.pdf`)

      try {
        await execFile(gsPath, [
          "-sDEVICE=pdfwrite",
          "-dCompatibilityLevel=1.4",
          "-dNOPAUSE",
          "-dBATCH",
          "-dQUIET",
          "-dDetectDuplicateImages=true",
          "-dCompressFonts=true",
          "-dSubsetFonts=true",
          "-dAutoRotatePages=/None",
          "-dDownsampleColorImages=true",
          "-dColorImageDownsampleType=/Bicubic",
          `-dColorImageResolution=${dpi}`,
          "-dDownsampleGrayImages=true",
          "-dGrayImageDownsampleType=/Bicubic",
          `-dGrayImageResolution=${dpi}`,
          "-dDownsampleMonoImages=true",
          "-dMonoImageDownsampleType=/Subsample",
          `-dMonoImageResolution=${dpi}`,
          "-dAutoFilterColorImages=false",
          "-dAutoFilterGrayImages=false",
          "-dColorImageFilter=/DCTEncode",
          "-dGrayImageFilter=/DCTEncode",
          `-dJPEGQ=${quality}`,
          `-sOutputFile=${attemptPath}`,
          inputPath,
        ], {
          timeout: compressionConfig.pdfCompression.externalCommandTimeoutMs,
          killSignal: "SIGKILL",
          maxBuffer: 1024 * 1024,
        })

        const outputStats = await stat(attemptPath)
        if (outputStats.size <= targetBytes) {
          if (outputStats.size > bestUnderSize) {
            bestUnderPath = attemptPath
            bestUnderSize = outputStats.size
          }
        } else if (outputStats.size < bestOverSize) {
          bestOverPath = attemptPath
          bestOverSize = outputStats.size
        }

        if (outputStats.size <= targetBytes && outputStats.size >= targetBytes * 0.99) {
          await writeFile(outputPath, await readFile(attemptPath))
          return { engine: "ghostscript", strategy: "target-under-limit" }
        }
      } finally {
        if (bestUnderPath !== attemptPath && bestOverPath !== attemptPath) {
          await rm(attemptPath, { force: true }).catch(() => {})
        }
      }
    }
  }

  await writeFile(outputPath, await readFile(bestUnderPath ?? bestOverPath))
  return {
    engine: "ghostscript",
    strategy: bestUnderPath ? "best-under-limit" : "closest-over-limit",
  }
}

async function compressWithPython(inputPath: string, outputPath: string, targetBytes: number, deadlineAt: number) {
  ensureDeadline(deadlineAt, "PDF compression timed out")

  await execFile(compressionConfig.pythonPdfBinary, [
    compressionConfig.pythonPdfScriptPath,
    inputPath,
    outputPath,
    String(targetBytes),
  ], {
    timeout: compressionConfig.pdfCompression.externalCommandTimeoutMs,
    killSignal: "SIGKILL",
    maxBuffer: 1024 * 1024,
  })

  return {
    engine: "python-pymupdf",
    strategy: "best-under-limit",
  }
}

export function getPdfCompressionCapabilities(): CompressionCapabilities["pdf"] {
  const runtime = getRuntimeCompressionCapabilities()

  return {
    engine:
      compressionConfig.pdfBackendPreference === "ghostscript"
        ? "ghostscript"
        : compressionConfig.pdfBackendPreference === "python"
        ? "python-pymupdf"
        : runtime.hasPythonPdfBackend
        ? "auto"
        : "limited",
    deployable: true,
    fallbackChain: ["ghostscript", "python-pymupdf", "client-raster-fallback"],
  }
}

export async function compressPdf(file: File, targetBytes: number): Promise<CompressionResult> {
  const tempDir = await mkdtemp(join(tmpdir(), "kamkro-pdf-"))
  const deadlineAt = createDeadline(compressionConfig.pdfCompression.totalTimeoutMs)

  try {
    const safeInputFileName = sanitizeFileName(file.name, "document.pdf")
    const safeOutputFileName = sanitizeFileName(
      `${safeInputFileName.replace(/\.pdf$/i, "")}_compressed.pdf`,
      "document_compressed.pdf"
    )
    const inputPath = join(tempDir, safeInputFileName)
    const outputPath = join(tempDir, safeOutputFileName)
    await writeFile(inputPath, Buffer.from(await file.arrayBuffer()))

    if (file.size <= targetBytes) {
      return {
        bytes: await readFile(inputPath),
        contentType: "application/pdf",
        fileName: safeInputFileName,
        meta: {
          strategy: "passthrough",
          engine: "none",
        },
      }
    }

    let meta: CompressionResult["meta"]

    if (compressionConfig.pdfBackendPreference === "ghostscript") {
      meta = await compressWithGhostscript(inputPath, outputPath, file.size, targetBytes, deadlineAt)
    } else if (compressionConfig.pdfBackendPreference === "python") {
      meta = await compressWithPython(inputPath, outputPath, targetBytes, deadlineAt)
    } else {
      try {
        meta = await compressWithGhostscript(inputPath, outputPath, file.size, targetBytes, deadlineAt)
      } catch {
        meta = await compressWithPython(inputPath, outputPath, targetBytes, deadlineAt)
      }
    }

    return {
      bytes: await readFile(outputPath),
      contentType: "application/pdf",
      fileName: outputPath.split("/").pop() ?? safeOutputFileName,
      meta,
    }
  } finally {
    await ensureCleanDir(tempDir)
  }
}
