"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import {
  Upload,
  Download,
  FileText,
  ImageIcon,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  X,
  RotateCw,
  RotateCcw,
  Sliders,
  Layers,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/file-utils"

interface ExtractedPage {
  page: number
  url: string
  blob: Blob
  rotation: number
  rawCanvas: HTMLCanvasElement
}

type PageMode = "all" | "custom"

function parseCustomPageNumbers(input: string, totalPages: number): number[] {
  if (!input.trim()) return Array.from({ length: totalPages }, (_, i) => i + 1)

  const pagesSet = new Set<number>()
  const parts = input.split(",")

  for (const part of parts) {
    const trimmed = part.trim()
    if (trimmed.includes("-")) {
      const [startStr, endStr] = trimmed.split("-")
      const start = parseInt(startStr, 10)
      const end = parseInt(endStr, 10)
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
          if (i >= 1 && i <= totalPages) {
            pagesSet.add(i)
          }
        }
      }
    } else {
      const num = parseInt(trimmed, 10)
      if (!isNaN(num) && num >= 1 && num <= totalPages) {
        pagesSet.add(num)
      }
    }
  }

  const result = Array.from(pagesSet).sort((a, b) => a - b)
  return result.length > 0 ? result : Array.from({ length: totalPages }, (_, i) => i + 1)
}

export function PdfToJpg() {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [extractedImages, setExtractedImages] = useState<ExtractedPage[]>([])
  const [pdfPageCount, setPdfPageCount] = useState<number>(0)

  // Options State
  const [pageMode, setPageMode] = useState<PageMode>("all")
  const [customPagesInput, setCustomPagesInput] = useState<string>("")
  const [initialRotation, setInitialRotation] = useState<number>(0)

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setExtractedImages([])
    setProgress(0)

    if ((rejectedFiles as File[]).length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    const f = acceptedFiles[0]
    if (f.size > 100 * 1024 * 1024) {
      setError("PDF file must be under 100MB.")
      return
    }

    setFile(f)

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"
      const arrayBuffer = await f.arrayBuffer()
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
      const pdf = await loadingTask.promise
      setPdfPageCount(pdf.numPages)
    } catch {
      setPdfPageCount(0)
    }
  }, [])

  const extractJpgs = async () => {
    if (!file) return
    setIsProcessing(true)
    setError(null)
    setProgress(0)
    setExtractedImages([])

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

      const arrayBuffer = await file.arrayBuffer()
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
      const pdf = await loadingTask.promise
      const totalPages = pdf.numPages

      const targetPageNumbers = pageMode === "custom"
        ? parseCustomPageNumbers(customPagesInput, totalPages)
        : Array.from({ length: totalPages }, (_, i) => i + 1)

      const pages: ExtractedPage[] = []
      const totalToProcess = targetPageNumbers.length

      for (let idx = 0; idx < totalToProcess; idx++) {
        const pageNum = targetPageNumbers[idx]
        setProgress(Math.round(((idx + 1) / totalToProcess) * 100))

        const page = await pdf.getPage(pageNum)
        const viewport = page.getViewport({ scale: 2.0 })

        const rawCanvas = document.createElement("canvas")
        rawCanvas.width = viewport.width
        rawCanvas.height = viewport.height
        const ctx = rawCanvas.getContext("2d")!

        await page.render({ canvasContext: ctx, viewport } as any).promise

        // Render with initial rotation if set
        let renderCanvas = rawCanvas
        if (initialRotation !== 0) {
          const rotCanvas = document.createElement("canvas")
          if (initialRotation === 90 || initialRotation === 270) {
            rotCanvas.width = rawCanvas.height
            rotCanvas.height = rawCanvas.width
          } else {
            rotCanvas.width = rawCanvas.width
            rotCanvas.height = rawCanvas.height
          }
          const rotCtx = rotCanvas.getContext("2d")!
          rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2)
          rotCtx.rotate((initialRotation * Math.PI) / 180)
          rotCtx.drawImage(rawCanvas, -rawCanvas.width / 2, -rawCanvas.height / 2)
          renderCanvas = rotCanvas
        }

        const blob = await new Promise<Blob>((resolve) => {
          renderCanvas.toBlob((b) => resolve(b!), "image/jpeg", 0.92)
        })

        const url = renderCanvas.toDataURL("image/jpeg", 0.92)
        pages.push({ page: pageNum, url, blob, rotation: initialRotation, rawCanvas })
      }

      setExtractedImages(pages)
    } catch (err) {
      console.error(err)
      setError("Failed to extract pages. Please check if the PDF is valid and not encrypted.")
    } finally {
      setIsProcessing(false)
      setProgress(100)
    }
  }

  // Individual Page Rotation Action
  const rotateSinglePage = (pageNumber: number, deltaAngle: number) => {
    setExtractedImages((prev) =>
      prev.map((item) => {
        if (item.page !== pageNumber) return item

        const newRotation = (item.rotation + deltaAngle + 360) % 360
        const srcCanvas = item.rawCanvas

        const rotatedCanvas = document.createElement("canvas")
        if (newRotation === 90 || newRotation === 270) {
          rotatedCanvas.width = srcCanvas.height
          rotatedCanvas.height = srcCanvas.width
        } else {
          rotatedCanvas.width = srcCanvas.width
          rotatedCanvas.height = srcCanvas.height
        }

        const ctx = rotatedCanvas.getContext("2d")!
        ctx.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2)
        ctx.rotate((newRotation * Math.PI) / 180)
        ctx.drawImage(srcCanvas, -srcCanvas.width / 2, -srcCanvas.height / 2)

        let newBlob: Blob = item.blob
        rotatedCanvas.toBlob((b) => {
          if (b) newBlob = b
        }, "image/jpeg", 0.92)

        const newUrl = rotatedCanvas.toDataURL("image/jpeg", 0.92)

        return {
          ...item,
          rotation: newRotation,
          url: newUrl,
          blob: newBlob,
        }
      })
    )
  }

  const downloadSingle = (item: ExtractedPage) => {
    const baseName = file!.name.replace(/\.[^/.]+$/, "")
    const link = document.createElement("a")
    link.href = item.url
    link.download = `${baseName}_page_${item.page}.jpg`
    link.click()
  }

  const downloadAll = () => {
    extractedImages.forEach((item, idx) => {
      setTimeout(() => downloadSingle(item), idx * 300)
    })
  }

  const reset = () => {
    extractedImages.forEach((item) => URL.revokeObjectURL(item.url))
    setFile(null)
    setExtractedImages([])
    setError(null)
    setProgress(0)
    setCustomPagesInput("")
    setPageMode("all")
    setInitialRotation(0)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: isProcessing,
  })

  return (
    <div className="space-y-6">
      {!file ? (
        <Card
          className={`border-2 border-dashed transition-all duration-300 ${
            isDragActive
              ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
              : "dark-glass-panel border-border hover:border-primary/50 hover:bg-muted/50 dark:hover:bg-white/7"
          }`}
        >
          <CardContent className="p-0">
            <div
              {...getRootProps()}
              className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-10"
            >
              <input {...getInputProps()} />
              <div className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"}`}>
                <ImageIcon className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-semibold">
                {isDragActive ? "Drop PDF here" : "Select PDF to Convert to JPG"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Convert custom PDF pages to JPG &amp; rotate pages on the fly
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">Supports PDFs up to 100MB</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Info Card */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatFileSize(file.size)} {pdfPageCount > 0 ? `• ${pdfPageCount} Pages` : ""}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={reset} disabled={isProcessing}>
                <X className="h-4 w-4 mr-1" />
                Change File
              </Button>
            </CardContent>
          </Card>

          {/* Options Card: Custom Pages & Initial Rotation */}
          <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-2">
              <Sliders className="h-4 w-4 text-primary" />
              <h3 className="font-extrabold text-sm text-foreground">Custom Pages &amp; Rotation Settings</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Page Selection Mode */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5 text-primary" />
                    Select Pages to Convert:
                  </label>
                </div>
                <div className="flex items-center gap-2 bg-muted/50 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPageMode("all")}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                      pageMode === "all" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All Pages ({pdfPageCount > 0 ? pdfPageCount : "Total"})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageMode("custom")}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                      pageMode === "custom" ? "bg-primary text-white shadow-xs" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Custom Pages
                  </button>
                </div>

                {pageMode === "custom" && (
                  <div className="pt-1 space-y-1">
                    <input
                      type="text"
                      value={customPagesInput}
                      onChange={(e) => setCustomPagesInput(e.target.value)}
                      placeholder="e.g. 1, 3, 5-8"
                      className="w-full h-9 px-3 rounded-lg border border-border bg-background text-xs font-bold text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Specify page numbers or ranges separated by commas (e.g. 1, 2, 4-7)
                    </p>
                  </div>
                )}
              </div>

              {/* Initial Rotation Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <RotateCw className="h-3.5 w-3.5 text-primary" />
                  Pre-Rotate Pages (Orientation):
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { angle: 0, label: "0° Normal" },
                    { angle: 90, label: "90° Right" },
                    { angle: 180, label: "180° Flip" },
                    { angle: 270, label: "270° Left" },
                  ].map((r) => (
                    <button
                      key={r.angle}
                      type="button"
                      onClick={() => setInitialRotation(r.angle)}
                      className={`py-2 px-1 text-[11px] font-bold rounded-lg border transition-all text-center ${
                        initialRotation === r.angle
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "bg-background border-border/70 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Processing or Action */}
          {extractedImages.length === 0 ? (
            <div className="space-y-3">
              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground font-medium">
                    <span>Extracting &amp; converting pages...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full progress-gradient rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}
              <Button
                onClick={extractJpgs}
                disabled={isProcessing}
                className="w-full h-12 text-base font-semibold shadow-lg bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white hover:opacity-90"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                    Converting Pages to JPG...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Convert PDF Pages to JPG
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in-up">
              {/* Success Header */}
              <Card className="border-primary/40 bg-primary/5 p-5 text-center space-y-3">
                <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary">
                  <CheckCircle2 className="h-8 w-8 animate-success-pop" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-foreground">
                    {extractedImages.length} Page{extractedImages.length > 1 ? "s" : ""} Extracted!
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Use the rotate buttons on any page thumbnail below to adjust orientation before downloading
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
                    onClick={downloadAll}
                    className="w-full sm:w-auto h-11 px-6 font-medium gap-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white hover:opacity-90"
                  >
                    <Download className="h-4 w-4" />
                    Download All ({extractedImages.length} JPGs)
                  </Button>
                  <Button variant="outline" onClick={() => setExtractedImages([])} className="w-full sm:w-auto h-11 px-6">
                    Change Page Options
                  </Button>
                </div>
              </Card>

              {/* Page Thumbnails Grid with Per-Page Rotation Controls */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {extractedImages.map((item) => (
                  <div key={item.page} className="group relative rounded-xl overflow-hidden border border-border/70 bg-card/90 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                    {/* Image Preview Container */}
                    <div className="relative w-full aspect-[3/4] bg-gray-200 dark:bg-gray-800 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.url}
                        alt={`Page ${item.page}`}
                        className="w-full h-full object-contain p-1"
                      />
                      {item.rotation !== 0 && (
                        <span className="absolute top-2 right-2 bg-primary text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
                          {item.rotation}°
                        </span>
                      )}
                    </div>

                    {/* Card Controls Bar */}
                    <div className="p-2.5 bg-muted/40 border-t border-border/50 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">Page {item.page}</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => rotateSinglePage(item.page, -90)}
                            className="p-1 rounded-md border border-border/60 bg-background text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                            title="Rotate Left 90°"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotateSinglePage(item.page, 90)}
                            className="p-1 rounded-md border border-border/60 bg-background text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                            title="Rotate Right 90°"
                          >
                            <RotateCw className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => downloadSingle(item)}
                        className="w-full h-8 text-xs font-bold gap-1 text-foreground"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download JPG
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
