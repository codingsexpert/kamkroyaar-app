"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument } from "pdf-lib"
import { Upload, X, Download, FileText, CheckCircle2, AlertCircle, ArrowRight, Lock, Target } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { formatFileSize } from "@/lib/file-utils"

const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB
const PAGE_COUNT_SCAN_LIMIT = 25 * 1024 * 1024 // Avoid mobile memory pressure on large PDFs.
const CLIENT_FALLBACK_LIMIT = 100 * 1024 * 1024 // Match server limit — always try client fallback
const PDF_REQUEST_TIMEOUT_MS = 300 * 1000
const ACCEPTED_PDF_TYPES = {
  "application/pdf": [".pdf"],
}

type CompressionStatus = "idle" | "compressing" | "done" | "error"
type SizeUnit = "KB" | "MB"
type CompressionMode = "standard" | "targetSize"

interface PdfFile {
  file: File
  id: string
  status: CompressionStatus
  compressedBlob?: Blob
  compressedFileName?: string
  progress: number
  error?: string
  pageCount?: number
}

const sizePresets = [
  { value: 500, unit: "KB", label: "500 KB" },
  { value: 1, unit: "MB", label: "1 MB" },
  { value: 2, unit: "MB", label: "2 MB" },
  { value: 5, unit: "MB", label: "5 MB" },
  { value: 10, unit: "MB", label: "10 MB" },
  { value: 25, unit: "MB", label: "25 MB" },
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function PdfCompressor() {
  const [files, setFiles] = useState<PdfFile[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  
  // Target size states
  const [compressionMode, setCompressionMode] = useState<CompressionMode>("targetSize")
  const [targetSize, setTargetSize] = useState<number>(5)
  const [targetSizeInput, setTargetSizeInput] = useState("5")
  const [targetUnit, setTargetUnit] = useState<SizeUnit>("MB")

  const resetProcessedFiles = useCallback(() => {
    if (isCompressing) return

    setFiles((prev) =>
      prev.map((file) => ({
        ...file,
        status: "idle",
        progress: 0,
        error: undefined,
        compressedBlob: undefined,
        compressedFileName: undefined,
      }))
    )
  }, [isCompressing])

  const getTargetSizeInBytes = (): number => {
    if (targetUnit === "KB") {
      return targetSize * 1024
    }
    return targetSize * 1024 * 1024
  }

  const startServerProgress = (fileId: string) => {
    return window.setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== fileId || f.status !== "compressing") {
            return f
          }

          return {
            ...f,
            progress: f.progress >= 88 ? f.progress : Math.min(f.progress + 2, 88),
          }
        })
      )
    }, 900)
  }

  const compressPdfViaApi = async (
    file: File,
    targetBytes: number,
    onUploadProgress: (progress: number) => void
  ): Promise<{ blob: Blob; fileName: string }> => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("targetBytes", String(targetBytes))

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open("POST", "/api/compress/pdf")
      xhr.responseType = "blob"
      xhr.timeout = PDF_REQUEST_TIMEOUT_MS

      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) {
          return
        }

        onUploadProgress(Math.round((event.loaded / event.total) * 100))
      }

      xhr.onload = async () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const blob = xhr.response
          resolve({
            blob,
            fileName:
              xhr.getResponseHeader("x-output-filename") ??
              `${file.name.replace(/\.pdf$/i, "")}_compressed.pdf`,
          })
          return
        }

        if (xhr.response instanceof Blob && xhr.response.type.includes("application/json")) {
          const payload = await xhr.response
            .text()
            .then((text) => JSON.parse(text))
            .catch(() => null)
          reject(new Error(payload?.error ?? "Native PDF compression failed"))
          return
        }

        reject(new Error("Native PDF compression failed"))
      }

      xhr.onerror = () => reject(new Error("Upload failed. Please check your internet connection and try again."))
      xhr.ontimeout = () =>
        reject(new Error("Upload timed out. Large PDFs can take a minute — please try again on a fast connection."))

      xhr.send(formData)
    })
  }

  const canvasToJpegBytes = async (canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array> => {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", quality)
    })

    if (!blob) {
      throw new Error("Canvas conversion failed")
    }

    return new Uint8Array(await blob.arrayBuffer())
  }

  const saveOptimizedPdf = async (pdfBytes: ArrayBuffer): Promise<Uint8Array> => {
    const pdfDoc = await PDFDocument.load(pdfBytes)

    return pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50,
    })
  }

  const rebuildPdfNearTarget = async (
    file: File,
    targetBytes: number,
    onProgress: (progress: number) => void
  ): Promise<Blob> => {
    if (file.size <= targetBytes) {
      return file
    }

    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

    const sourceBytes = new Uint8Array(await file.arrayBuffer())
    const loadingTask = pdfjs.getDocument({
      data: sourceBytes,
      useWorkerFetch: false,
    })
    const sourcePdf = await loadingTask.promise

    let bestBlob: Blob | null = null
    let bestScore = Number.POSITIVE_INFINITY
    const sizeRatio = clamp(targetBytes / file.size, 0.08, 1)
    const baseScale = clamp(Math.sqrt(sizeRatio) * 1.08, 0.45, 1)
    const scaleCandidates = [Number(baseScale.toFixed(2))]
    const qualityCandidates = [
      clamp(0.88 * Math.sqrt(sizeRatio) + 0.08, 0.38, 0.9),
      clamp(0.62 * Math.sqrt(sizeRatio) + 0.02, 0.3, 0.68),
    ].map((value) => Number(value.toFixed(2)))
    const totalAttempts = scaleCandidates.length * qualityCandidates.length

    for (let scaleIndex = 0; scaleIndex < scaleCandidates.length; scaleIndex++) {
      const scale = scaleCandidates[scaleIndex]
      const renderedPages: Array<{ canvas: HTMLCanvasElement; width: number; height: number }> = []

      for (let pageNumber = 1; pageNumber <= sourcePdf.numPages; pageNumber++) {
        const page = await sourcePdf.getPage(pageNumber)
        const baseViewport = page.getViewport({ scale: 1 })
        const renderViewport = page.getViewport({ scale })
        const canvas = document.createElement("canvas")
        const context = canvas.getContext("2d")

        if (!context) {
          throw new Error("Canvas not supported")
        }

        canvas.width = Math.max(1, Math.floor(renderViewport.width))
        canvas.height = Math.max(1, Math.floor(renderViewport.height))

        await page.render({
          canvas,
          canvasContext: context,
          viewport: renderViewport,
        }).promise

        renderedPages.push({
          canvas,
          width: baseViewport.width,
          height: baseViewport.height,
        })

        const renderShare = (pageNumber / sourcePdf.numPages) * (1 / scaleCandidates.length) * 100
        onProgress(Math.round(scaleIndex * (100 / scaleCandidates.length) + renderShare * 0.35))
      }

      for (let qualityIndex = 0; qualityIndex < qualityCandidates.length; qualityIndex++) {
        const quality = qualityCandidates[qualityIndex]
        const attemptIndex = scaleIndex * qualityCandidates.length + qualityIndex
        const rebuiltPdf = await PDFDocument.create()

        for (let pageIndex = 0; pageIndex < renderedPages.length; pageIndex++) {
          const renderedPage = renderedPages[pageIndex]
          const jpegBytes = await canvasToJpegBytes(renderedPage.canvas, quality)
          const embeddedImage = await rebuiltPdf.embedJpg(jpegBytes)
          const newPage = rebuiltPdf.addPage([renderedPage.width, renderedPage.height])

          newPage.drawImage(embeddedImage, {
            x: 0,
            y: 0,
            width: renderedPage.width,
            height: renderedPage.height,
          })

          onProgress(
            Math.round(((attemptIndex + (pageIndex + 1) / renderedPages.length) / totalAttempts) * 100)
          )
        }

        const rebuiltBytes = await rebuiltPdf.save({
          useObjectStreams: true,
          addDefaultPage: false,
          objectsPerTick: 50,
        })
        const candidateBlob = new Blob([rebuiltBytes], { type: "application/pdf" })
        const overshoot = candidateBlob.size - targetBytes
        const score = overshoot > 0 ? overshoot * 1.5 : Math.abs(overshoot) * 4

        if (score < bestScore) {
          bestBlob = candidateBlob
          bestScore = score
        }

        if (candidateBlob.size <= targetBytes && candidateBlob.size >= targetBytes * 0.985) {
          renderedPages.forEach(({ canvas }) => {
            canvas.width = 0
            canvas.height = 0
          })
          await loadingTask.destroy()
          return candidateBlob
        }

        if (candidateBlob.size > targetBytes * 0.99 && candidateBlob.size <= targetBytes * 1.02) {
          renderedPages.forEach(({ canvas }) => {
            canvas.width = 0
            canvas.height = 0
          })
          await loadingTask.destroy()
          return candidateBlob
        }
      }

      renderedPages.forEach(({ canvas }) => {
        canvas.width = 0
        canvas.height = 0
      })
    }

    await loadingTask.destroy()
    return bestBlob ?? file
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)

    if (rejectedFiles.length > 0) {
      setError("Only PDF files up to 100MB are supported.")
      return
    }

    if (files.length + acceptedFiles.length > 5) {
      setError("You can compress up to 5 PDF files at a time.")
      return
    }

    const newFiles: PdfFile[] = []

    for (const file of acceptedFiles) {
      if (file.size > PAGE_COUNT_SCAN_LIMIT) {
        newFiles.push({
          file,
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          status: "idle",
          progress: 0,
        })
        continue
      }

      try {
        const arrayBuffer = await file.arrayBuffer()
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
        const pageCount = pdfDoc.getPageCount()

        newFiles.push({
          file,
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          status: "idle",
          progress: 0,
          pageCount,
        })
      } catch (err) {
        if (String(err).includes("encrypted") || String(err).includes("password")) {
          setError(`"${file.name}" is password protected. Please upload an unlocked PDF.`)
        } else {
          newFiles.push({
            file,
            id: `${file.name}-${Date.now()}-${Math.random()}`,
            status: "idle",
            progress: 0,
          })
        }
      }
    }

    setFiles((prev) => [...prev, ...newFiles])
  }, [files.length])

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const clearAll = () => {
    setFiles([])
    setError(null)
  }

  const compressPdfs = async () => {
    if (files.length === 0) return

    setIsCompressing(true)

    for (let i = 0; i < files.length; i++) {
      const fileData = files[i]
      if (fileData.status === "done") continue

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileData.id ? { ...f, status: "compressing", progress: 10 } : f
        )
      )

      try {
        let compressedBlob: Blob
        let compressedFileName: string | undefined

        if (compressionMode === "targetSize") {
          const targetBytes = getTargetSizeInBytes()
          setFiles((prev) =>
            prev.map((f) => (f.id === fileData.id ? { ...f, progress: 20 } : f))
          )
          const serverProgress = startServerProgress(fileData.id)

          try {
            const result = await compressPdfViaApi(fileData.file, targetBytes, (uploadProgress) => {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === fileData.id
                    ? { ...f, progress: Math.max(f.progress, Math.min(65, 20 + Math.round(uploadProgress * 0.45))) }
                    : f
                )
              )
            })
            window.clearInterval(serverProgress)
            compressedBlob = result.blob
            compressedFileName = result.fileName
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileData.id ? { ...f, progress: 90, compressedFileName } : f
              )
            )
          } catch (apiError) {
            window.clearInterval(serverProgress)
            // For all PDF sizes: if server compression fails, try client-side PDF.js rebuild
            // (works well for text/vector PDFs; image-heavy PDFs need server)
            if (fileData.file.size > CLIENT_FALLBACK_LIMIT) {
              // This should never be reached since CLIENT_FALLBACK_LIMIT = MAX_FILE_SIZE
              // but just in case — surface the real server error
              throw apiError instanceof Error
                ? apiError
                : new Error("Server compression failed for this large PDF. Please try again or reduce target size.")
            }
            compressedBlob = await rebuildPdfNearTarget(fileData.file, targetBytes, (progress) => {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === fileData.id ? { ...f, progress: Math.min(progress, 95) } : f
                )
              )
            })
          }
        } else {
          const progressInterval = setInterval(() => {
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileData.id && f.status === "compressing"
                  ? { ...f, progress: Math.min(f.progress + 10, 90) }
                  : f
              )
            )
          }, 200)

          const arrayBuffer = await fileData.file.arrayBuffer()
          const compressedBytes = await saveOptimizedPdf(arrayBuffer)
          clearInterval(progressInterval)
          compressedBlob = new Blob([compressedBytes], { type: "application/pdf" })
        }

        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileData.id
              ? {
                  ...f,
                  status: "done",
                  progress: 100,
                  compressedBlob,
                  compressedFileName,
                }
              : f
          )
        )
      } catch (err) {
        const errorMessage = String(err).includes("encrypted") || String(err).includes("password")
          ? "Password-protected PDFs are not supported."
          : err instanceof Error && err.message
          ? err.message
          : "Compression failed. Please try again."

        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileData.id
              ? {
                  ...f,
                  status: "error",
                  progress: 0,
                  error: errorMessage,
                }
              : f
          )
        )
      }
    }

    setIsCompressing(false)
  }

  const downloadFile = (fileData: PdfFile) => {
    if (!fileData.compressedBlob) return

    const link = document.createElement("a")
    link.href = URL.createObjectURL(fileData.compressedBlob)
    link.download = fileData.compressedFileName ?? `${fileData.file.name.replace(/\.pdf$/i, "")}_compressed.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  const downloadAll = () => {
    files.forEach((fileData) => {
      if (fileData.status === "done" && fileData.compressedBlob) {
        downloadFile(fileData)
      }
    })
  }

  const applyPreset = (preset: typeof sizePresets[0]) => {
    resetProcessedFiles()
    setTargetSize(preset.value)
    setTargetSizeInput(String(preset.value))
    setTargetUnit(preset.unit as SizeUnit)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_PDF_TYPES,
    maxSize: MAX_FILE_SIZE,
    maxFiles: 5,
    disabled: isCompressing,
  })

  const completedCount = files.filter((f) => f.status === "done").length
  const totalSavedBytes = files.reduce((acc, f) => {
    if (f.status === "done" && f.compressedBlob) {
      const saved = f.file.size - f.compressedBlob.size
      return acc + (saved > 0 ? saved : 0)
    }
    return acc
  }, 0)

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
            : isCompressing
            ? "dark-glass-panel border-muted opacity-50 cursor-not-allowed"
            : "dark-glass-panel border-border hover:border-primary/50 hover:bg-muted/50 dark:hover:bg-white/7"
        }`}
      >
        <CardContent className="p-0">
          <div
            {...getRootProps()}
            className="flex min-h-[200px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
          >
            <input {...getInputProps()} />
            <div className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"}`}>
              <Upload className={`h-8 w-8 transition-colors ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
            </div>
            <p className="text-lg font-medium">
              {isDragActive ? "Drop your files here" : "Drop your PDF here"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">or click to browse</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">PDF</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">Max 100MB</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">Max 5 files</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* File List & Options */}
      {files.length > 0 && (
        <div className="space-y-6">
          {/* Compression Mode Toggle */}
          <Card className="dark-glass-panel border-border/70 bg-card/85 shadow-[0_22px_60px_-42px_rgba(22,34,24,0.22)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <Label htmlFor="pdf-target-mode" className="font-medium">Target Size Goal</Label>
                </div>
                <Switch
                  id="pdf-target-mode"
                  checked={compressionMode === "targetSize"}
                  onCheckedChange={(checked) => {
                    resetProcessedFiles()
                    setCompressionMode(checked ? "targetSize" : "standard")
                  }}
                />
              </div>

              {compressionMode === "targetSize" ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Set a target size and let the app shrink the PDF as close to that limit as possible.
                  </p>
                  
                  {/* Custom Size Input */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Custom target size - type your own number
                    </Label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input
                        type="number"
                        value={targetSizeInput}
                        placeholder={targetUnit === "KB" ? "Example: 800" : "Example: 10"}
                        aria-label="Enter custom PDF target size"
                        onChange={(e) => {
                          resetProcessedFiles()
                          setTargetSizeInput(e.target.value)
                          const parsedValue = parseInt(e.target.value, 10)
                          if (!Number.isNaN(parsedValue) && parsedValue > 0) {
                            setTargetSize(parsedValue)
                          }
                        }}
                        onBlur={() => {
                          const parsedValue = Math.max(1, parseInt(targetSizeInput, 10) || 1)
                          setTargetSize(parsedValue)
                          setTargetSizeInput(String(parsedValue))
                        }}
                        className="flex-1"
                        min={1}
                        max={targetUnit === "KB" ? 102400 : 100}
                      />
                      <Select
                        value={targetUnit}
                        onValueChange={(v) => {
                          resetProcessedFiles()
                          const parsedValue = Math.max(1, parseInt(targetSizeInput, 10) || 1)
                          setTargetSize(parsedValue)
                          setTargetSizeInput(String(parsedValue))
                          setTargetUnit(v as SizeUnit)
                        }}
                      >
                        <SelectTrigger className="w-full sm:w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="KB">KB</SelectItem>
                          <SelectItem value="MB">MB</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter the size you want, then choose KB or MB. Example: type 800 with KB, or 10 with MB.
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Quick presets:</Label>
                    <div className="flex flex-wrap gap-2">
                      {sizePresets.map((preset) => (
                        <Button
                          key={preset.label}
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset(preset)}
                          className={
                            targetSize === preset.value && targetUnit === preset.unit
                              ? "border-primary bg-primary/5"
                              : ""
                          }
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Note: stronger PDF reduction can soften text selection in scanned or image-heavy documents.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Standard PDF Optimization</h3>
                  <p className="text-sm text-muted-foreground">
                    This mode optimizes PDF structure using a privacy-friendly browser workflow. It is helpful, but
                    not always as aggressive as dedicated desktop tools.
                  </p>
                  <div className="rounded-lg border border-border/60 bg-muted/40 p-4 text-xs leading-6 text-muted-foreground">
                    Best for:
                    <br />
                    making PDFs lighter, improving download and sharing speed, and keeping the process inside the browser.
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Header */}
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Files ({files.length}/5)</h3>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={clearAll} disabled={isCompressing}>
                Clear All
              </Button>
              {completedCount > 0 && (
                <Button variant="outline" size="sm" onClick={downloadAll}>
                  <Download className="h-4 w-4 mr-1" />
                  Download All
                </Button>
              )}
            </div>
          </div>

          {/* Files Grid */}
          <div className="grid gap-3">
            {files.map((fileData) => (
              <Card key={fileData.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {/* Icon */}
                    <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                      <FileText className="h-7 w-7 text-red-500" />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{fileData.file.name}</p>

                      {/* Page count */}
                      {fileData.pageCount && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {fileData.pageCount} page{fileData.pageCount > 1 ? "s" : ""}
                        </p>
                      )}

                      {/* Size Comparison */}
                      <div className="mt-1 flex items-center gap-2 text-sm flex-wrap">
                        <span className="text-muted-foreground">{formatFileSize(fileData.file.size)}</span>
                        {fileData.status === "done" && fileData.compressedBlob && (
                          <>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span className="font-medium text-primary">
                              {formatFileSize(fileData.compressedBlob.size)}
                            </span>
                            {fileData.compressedBlob.size < fileData.file.size && (
                              <span className="text-xs text-muted-foreground">
                                ({Math.round((1 - fileData.compressedBlob.size / fileData.file.size) * 100)}% saved)
                              </span>
                            )}
                          </>
                        )}
                      </div>

                      {/* Progress Bar */}
                      {fileData.status === "compressing" && (
                        <div className="mt-2">
                          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full bg-primary transition-all duration-300"
                              style={{ width: `${fileData.progress}%` }}
                            />
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Compressing... {fileData.progress}%
                          </p>
                        </div>
                      )}

                      {/* Status */}
                      {fileData.status === "done" && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Optimized!</span>
                        </div>
                      )}

                      {fileData.status === "error" && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-destructive">
                          {fileData.error?.includes("Password") ? (
                            <Lock className="h-3 w-3" />
                          ) : (
                            <AlertCircle className="h-3 w-3" />
                          )}
                          <span>{fileData.error}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {fileData.status === "done" && (
                        <Button size="sm" variant="outline" onClick={() => downloadFile(fileData)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeFile(fileData.id)}
                        disabled={isCompressing && fileData.status === "compressing"}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Compress Button */}
          <Button
            onClick={compressPdfs}
            disabled={isCompressing || files.every((f) => f.status === "done")}
            className="w-full h-12 text-lg"
            size="lg"
          >
            {isCompressing
              ? "Compressing..."
              : completedCount === files.length
              ? "All Done!"
              : compressionMode === "targetSize"
              ? `Optimize for ${targetSize} ${targetUnit}`
              : `Compress ${files.length - completedCount} PDF${files.length - completedCount > 1 ? "s" : ""}`}
          </Button>

          {/* Summary */}
          {completedCount > 0 && totalSavedBytes > 0 && (
            <div className="rounded-lg bg-primary/10 p-4 text-center">
              <p className="text-sm font-medium text-primary">
                Total saved: {formatFileSize(totalSavedBytes)}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
