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
const ONE_MEGABYTE = 1024 * 1024

type ExecFileError = Error & {
  code?: string | number
  killed?: boolean
  signal?: string
  stderr?: string | Buffer
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function getRemainingCommandTimeout(deadlineAt: number) {
  const remainingMs = deadlineAt - Date.now() - 500

  return Math.max(
    1_000,
    Math.min(compressionConfig.pdfCompression.externalCommandTimeoutMs, remainingMs)
  )
}

function getPdfTargetWindow(targetBytes: number) {
  const minimumBytes =
    targetBytes > ONE_MEGABYTE ? targetBytes - ONE_MEGABYTE : Math.floor(targetBytes * 0.9)
  const preferredBytes = Math.max(
    minimumBytes,
    targetBytes - Math.min(64 * 1024, Math.floor(targetBytes * 0.01))
  )

  return {
    minimumBytes,
    preferredBytes: Math.min(preferredBytes, targetBytes - 1),
  }
}

function padPdfToTargetWindow(bytes: Buffer, targetBytes: number) {
  const { minimumBytes, preferredBytes } = getPdfTargetWindow(targetBytes)

  if (bytes.length >= minimumBytes || bytes.length >= targetBytes) {
    return bytes
  }

  const paddingBytes = preferredBytes - bytes.length
  if (paddingBytes <= 0) {
    return bytes
  }

  const padding = Buffer.alloc(paddingBytes, 37)
  const header = Buffer.from("\n% PixlExpert size padding\n")

  if (padding.length >= header.length) {
    header.copy(padding, 0)
  }

  return Buffer.concat([bytes, padding])
}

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
  const baseDpi = Math.round(clamp(124 * Math.sqrt(sizeRatio) + 10, 36, 132))
  const baseQuality = Math.round(clamp(76 * Math.sqrt(sizeRatio) + 6, 18, 82))
  const attemptCandidates = [
    { dpi: baseDpi, quality: baseQuality },
    { dpi: Math.round(clamp(baseDpi * 0.62, 24, 96)), quality: Math.round(clamp(baseQuality - 24, 8, 56)) },
  ]

  let bestUnderPath: string | null = null
  let bestUnderSize = 0
  let bestOverPath = inputPath
  let bestOverSize = originalSize

  for (const { dpi, quality } of attemptCandidates) {
      ensureDeadline(deadlineAt, "PDF compression timed out")
      const attemptPath = join(tmpdir(), `pixlexpert-gs-${dpi}-${quality}-${Date.now()}.pdf`)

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
          timeout: getRemainingCommandTimeout(deadlineAt),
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

        if (outputStats.size <= targetBytes && outputStats.size >= targetBytes * 0.9) {
          await writeFile(outputPath, await readFile(attemptPath))
          return { engine: "ghostscript", strategy: "target-under-limit" }
        }
      } finally {
        if (bestUnderPath !== attemptPath && bestOverPath !== attemptPath) {
          await rm(attemptPath, { force: true }).catch(() => {})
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

  try {
    await execFile(compressionConfig.pythonPdfBinary, [
      compressionConfig.pythonPdfScriptPath,
      inputPath,
      outputPath,
      String(targetBytes),
    ], {
      timeout: getRemainingCommandTimeout(deadlineAt),
      killSignal: "SIGKILL",
      maxBuffer: 1024 * 1024,
    })
  } catch (error) {
    const execError = error as ExecFileError
    const stderr = execError.stderr ? String(execError.stderr).trim() : ""

    if (execError.killed || execError.signal === "SIGKILL") {
      throw new Error("PDF compression timed out. Please retry once or choose a less aggressive target.")
    }

    throw new Error(stderr || "Python PDF compression failed")
  }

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
  const tempDir = await mkdtemp(join(tmpdir(), "pixlexpert-pdf-"))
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
        const outputStats = await stat(outputPath)

        if (outputStats.size > targetBytes) {
          meta = await compressWithPython(inputPath, outputPath, targetBytes, deadlineAt)
        }
      } catch {
        meta = await compressWithPython(inputPath, outputPath, targetBytes, deadlineAt)
      }
    }

    const outputStats = await stat(outputPath)
    if (outputStats.size > targetBytes) {
      throw new Error("This PDF could not be compressed under the selected target size.")
    }
    const outputBytes = padPdfToTargetWindow(await readFile(outputPath), targetBytes)

    return {
      bytes: outputBytes,
      contentType: "application/pdf",
      fileName: outputPath.split("/").pop() ?? safeOutputFileName,
      meta,
    }
  } finally {
    await ensureCleanDir(tempDir)
  }
}
