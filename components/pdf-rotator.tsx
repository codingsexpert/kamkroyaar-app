"use client"

import { useCallback, useState, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, degrees } from "pdf-lib"
import {
  Upload,
  Download,
  FileText,
  RotateCw,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  X,
  Layers,
  RotateCcw as ResetIcon,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/file-utils"

interface PageThumb {
  pageNumber: number
  previewUrl: string
  rotation: number // 0, 90, 180, 270
}

export function PdfRotator() {
  const [file, setFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isLoadingPages, setIsLoadingPages] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [pageThumbs, setPageThumbs] = useState<PageThumb[]>([])
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)
    setPageThumbs([])

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF document.")
      return
    }

    const f = acceptedFiles[0]
    setFile(f)
    setIsLoadingPages(true)

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

      const arrayBuffer = await f.arrayBuffer()
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
      const pdf = await loadingTask.promise
      const totalPages = pdf.numPages

      const thumbs: PageThumb[] = []
      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 0.6 })

        const canvas = document.createElement("canvas")
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext("2d")!

        await page.render({ canvasContext: ctx, viewport } as any).promise
        thumbs.push({
          pageNumber: i,
          previewUrl: canvas.toDataURL("image/png"),
          rotation: 0,
        })
      }

      setPageThumbs(thumbs)
    } catch (err) {
      console.error(err)
      setError("Failed to load PDF pages. Please check if the file is encrypted or corrupted.")
    } finally {
      setIsLoadingPages(false)
    }
  }, [])

  // Rotate Single Page in state
  const rotateSinglePage = (pageNumber: number, deltaAngle: number) => {
    setOutputUrl(null)
    setPageThumbs((prev) =>
      prev.map((p) => {
        if (p.pageNumber !== pageNumber) return p
        return {
          ...p,
          rotation: (p.rotation + deltaAngle + 360) % 360,
        }
      })
    )
  }

  // Rotate All Pages
  const rotateAllPages = (deltaAngle: number) => {
    setOutputUrl(null)
    setPageThumbs((prev) =>
      prev.map((p) => ({
        ...p,
        rotation: (p.rotation + deltaAngle + 360) % 360,
      }))
    )
  }

  // Reset all page rotations to 0
  const resetRotations = () => {
    setOutputUrl(null)
    setPageThumbs((prev) =>
      prev.map((p) => ({
        ...p,
        rotation: 0,
      }))
    )
  }

  // Save Rotated PDF file
  const saveRotatedPdf = async () => {
    if (!file || pageThumbs.length === 0) return

    setIsProcessing(true)
    setError(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
      const pages = pdfDoc.getPages()

      pageThumbs.forEach((thumb) => {
        const pageIndex = thumb.pageNumber - 1
        if (pages[pageIndex] && thumb.rotation !== 0) {
          const currentRotation = pages[pageIndex].getRotation().angle
          pages[pageIndex].setRotation(degrees((currentRotation + thumb.rotation) % 360))
        }
      })

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_rotated.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err) {
      console.error(err)
      setError("Failed to rotate PDF. Please check if the file is encrypted or corrupted.")
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadPdf = () => {
    if (!outputUrl) return
    const link = document.createElement("a")
    link.href = outputUrl
    link.download = outputFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const resetAll = () => {
    setFile(null)
    setOutputUrl(null)
    setError(null)
    setPageThumbs([])
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: isProcessing || isLoadingPages,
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
              className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
            >
              <input {...getInputProps()} />
              <div className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"}`}>
                <RotateCw className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-semibold">
                {isDragActive ? "Drop PDF file here" : "Select PDF Document to Rotate Pages"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                View all PDF pages visually &amp; rotate any individual page or all pages
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Info Header */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatFileSize(file.size)} {pageThumbs.length > 0 ? `• ${pageThumbs.length} Pages` : ""}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={resetAll} disabled={isProcessing}>
                <X className="h-4 w-4 mr-1" />
                Change File
              </Button>
            </CardContent>
          </Card>

          {/* Global Rotation Actions Header */}
          {pageThumbs.length > 0 && (
            <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-primary" />
                  <span className="text-xs font-extrabold text-foreground">
                    All Pages Rotation Controls:
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => rotateAllPages(90)}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <RotateCw className="h-3.5 w-3.5 text-emerald-500" />
                    Rotate All Right 90°
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => rotateAllPages(-90)}
                    className="text-xs font-semibold gap-1.5"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-purple-500" />
                    Rotate All Left 90°
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={resetRotations}
                    className="text-xs font-semibold text-muted-foreground hover:text-foreground gap-1"
                  >
                    <ResetIcon className="h-3.5 w-3.5" />
                    Reset
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Page Loading Spinner */}
          {isLoadingPages && (
            <div className="p-8 text-center space-y-3">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="text-sm font-semibold text-foreground">Rendering visual page thumbnails...</p>
            </div>
          )}

          {/* Visual Page Thumbnails Grid */}
          {pageThumbs.length > 0 && !isLoadingPages && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {pageThumbs.map((thumb) => (
                  <div
                    key={thumb.pageNumber}
                    className="group relative rounded-xl border border-border/70 bg-card/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
                  >
                    {/* Thumbnail Image Canvas with Rotation */}
                    <div className="relative w-full aspect-[3/4] bg-gray-200 dark:bg-gray-800 flex items-center justify-center overflow-hidden p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb.previewUrl}
                        alt={`Page ${thumb.pageNumber}`}
                        style={{ transform: `rotate(${thumb.rotation}deg)` }}
                        className="w-full h-full object-contain transition-transform duration-300"
                      />

                      {thumb.rotation !== 0 && (
                        <span className="absolute top-2 right-2 bg-primary text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-xs">
                          {thumb.rotation}°
                        </span>
                      )}

                      <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                        Page {thumb.pageNumber}
                      </span>
                    </div>

                    {/* Individual Page Rotation Buttons */}
                    <div className="p-2 bg-muted/40 border-t border-border/50 flex items-center justify-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => rotateSinglePage(thumb.pageNumber, -90)}
                        className="h-8 px-2.5 text-xs font-semibold gap-1 flex-1"
                        title="Rotate Left 90°"
                      >
                        <RotateCcw className="h-3.5 w-3.5 text-purple-500" />
                        -90°
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => rotateSinglePage(thumb.pageNumber, 90)}
                        className="h-8 px-2.5 text-xs font-semibold gap-1 flex-1"
                        title="Rotate Right 90°"
                      >
                        <RotateCw className="h-3.5 w-3.5 text-emerald-500" />
                        +90°
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {!outputUrl ? (
                <Button
                  onClick={saveRotatedPdf}
                  disabled={isProcessing}
                  className="w-full h-12 text-base font-bold shadow-lg bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white hover:opacity-90 transition-opacity"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                      Applying Rotations &amp; Saving PDF...
                    </>
                  ) : (
                    <>
                      <RotateCw className="mr-2 h-5 w-5" />
                      Save &amp; Download Rotated PDF
                    </>
                  )}
                </Button>
              ) : (
                <Card className="border-emerald-500/40 bg-emerald-500/5 p-6 text-center space-y-4 animate-fade-in-up">
                  <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-8 w-8 animate-success-pop" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-foreground">PDF Rotated &amp; Saved Successfully!</h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Total Pages: {pageThumbs.length} • Size: {formatFileSize(outputSize)}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                      <Download className="h-5 w-5" />
                      Download Rotated PDF
                    </Button>
                    <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6 font-semibold">
                      Rotate More Pages
                    </Button>
                  </div>
                </Card>
              )}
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
