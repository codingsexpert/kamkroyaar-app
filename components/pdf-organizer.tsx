"use client"

import { useCallback, useState, useRef } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, degrees } from "pdf-lib"
import {
  Upload,
  X,
  Download,
  FileText,
  Trash2,
  RotateCcw,
  RotateCw,
  Copy,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  LayoutGrid,
  GripVertical,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/file-utils"

interface PageItem {
  id: string
  pageIndex: number
  originalPageNum: number
  thumbnailUrl: string
  rotation: number // 0, 90, 180, 270
}

export function PdfOrganizer() {
  const [file, setFile] = useState<File | null>(null)
  const [pages, setPages] = useState<PageItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [isLoadingPages, setIsLoadingPages] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Drag State for HTML5 Drag and Drop
  const dragItemIndex = useRef<number | null>(null)
  const dragOverItemIndex = useRef<number | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    const pdfFile = acceptedFiles[0]
    setFile(pdfFile)
    setIsLoadingPages(true)

    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

      const arrayBuffer = await pdfFile.arrayBuffer()
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
      const pdf = await loadingTask.promise
      const count = pdf.numPages

      const loadedItems: PageItem[] = []

      for (let i = 1; i <= count; i++) {
        const page = await pdf.getPage(i)
        const viewport = page.getViewport({ scale: 0.35 })

        const canvas = document.createElement("canvas")
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext("2d")

        if (ctx) {
          await page.render({ canvasContext: ctx, viewport, canvas: canvas } as any).promise
        }

        loadedItems.push({
          id: `page-${i}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          pageIndex: i - 1,
          originalPageNum: i,
          thumbnailUrl: canvas.toDataURL("image/png"),
          rotation: 0,
        })
      }

      setPages(loadedItems)
    } catch (err) {
      console.error("PDF Read Error:", err)
      setError("Failed to load PDF pages. Please check if the PDF file is valid and unencrypted.")
    } finally {
      setIsLoadingPages(false)
    }
  }, [])

  // Reorder Handlers (Drag & Drop)
  const handleDragStart = (index: number) => {
    dragItemIndex.current = index
  }

  const handleDragEnter = (index: number) => {
    dragOverItemIndex.current = index
  }

  const handleDragEnd = () => {
    if (dragItemIndex.current !== null && dragOverItemIndex.current !== null && dragItemIndex.current !== dragOverItemIndex.current) {
      const from = dragItemIndex.current
      const to = dragOverItemIndex.current
      setOutputUrl(null)
      setPages((prev) => {
        const copy = [...prev]
        const [moved] = copy.splice(from, 1)
        copy.splice(to, 0, moved)
        return copy
      })
    }
    dragItemIndex.current = null
    dragOverItemIndex.current = null
  }

  // Move Page Left / Right
  const moveLeft = (index: number) => {
    if (index === 0) return
    setOutputUrl(null)
    setPages((prev) => {
      const copy = [...prev]
      const temp = copy[index - 1]
      copy[index - 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  const moveRight = (index: number) => {
    if (index === pages.length - 1) return
    setOutputUrl(null)
    setPages((prev) => {
      const copy = [...prev]
      const temp = copy[index + 1]
      copy[index + 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  // Rotate Page
  const rotatePage = (index: number, direction: "cw" | "ccw") => {
    setOutputUrl(null)
    setPages((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item
        const delta = direction === "cw" ? 90 : -90
        const newRotation = (item.rotation + delta + 360) % 360
        return { ...item, rotation: newRotation }
      })
    )
  }

  // Duplicate Page
  const duplicatePage = (index: number) => {
    setOutputUrl(null)
    setPages((prev) => {
      const copy = [...prev]
      const original = copy[index]
      const dup: PageItem = {
        ...original,
        id: `page-dup-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      }
      copy.splice(index + 1, 0, dup)
      return copy
    })
  }

  // Delete Page
  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      setError("PDF must contain at least 1 page.")
      return
    }
    setOutputUrl(null)
    setPages((prev) => prev.filter((_, i) => i !== index))
  }

  // Save & Build Organized PDF Engine
  const saveOrganizedPdf = async () => {
    if (!file || pages.length === 0) return

    setIsProcessing(true)
    setError(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const srcDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
      const newPdf = await PDFDocument.create()

      for (const item of pages) {
        const [copiedPage] = await newPdf.copyPages(srcDoc, [item.pageIndex])

        if (item.rotation !== 0) {
          const currentRot = copiedPage.getRotation().angle
          copiedPage.setRotation(degrees((currentRot + item.rotation) % 360))
        }

        newPdf.addPage(copiedPage)
      }

      const pdfBytes = await newPdf.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_organized.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err: unknown) {
      console.error(err)
      setError("Failed to generate organized PDF. Please check if the PDF file is valid.")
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

  const reset = () => {
    setFile(null)
    setPages([])
    setOutputUrl(null)
    setError(null)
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
              <div
                className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${
                  isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"
                }`}
              >
                <LayoutGrid className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-bold">
                {isDragActive ? "Drop PDF file here" : "Select PDF Document to Organize Pages"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                Drag-and-drop to reorder pages, rotate 90°, duplicate or delete PDF pages visually
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Header Info */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">
                    {formatFileSize(file.size)} • {pages.length} Pages Remaining
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={reset} className="text-xs font-semibold">
                Change File
              </Button>
            </CardContent>
          </Card>

          {isLoadingPages ? (
            <Card className="dark-glass-panel border-border/70 p-12 text-center space-y-3">
              <RefreshCw className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-base font-bold text-foreground">Rendering Visual PDF Page Thumbnails...</p>
              <p className="text-xs text-muted-foreground">Please wait while page previews are rendered.</p>
            </Card>
          ) : (
            <>
              {/* Visual PDF Pages Grid with Drag & Drop Reordering & Controls */}
              <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {pages.map((p, idx) => (
                  <Card
                    key={p.id}
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    onDragEnter={() => handleDragEnter(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDragEnd={handleDragEnd}
                    className="dark-glass-panel border-border/70 p-3 flex flex-col justify-between items-center text-center gap-2 group hover:border-primary/50 transition-all cursor-grab active:cursor-grabbing shadow-sm"
                  >
                    {/* Card Header & Page Number Badge */}
                    <div className="flex items-center justify-between w-full text-xs font-bold text-muted-foreground px-0.5">
                      <span className="flex items-center gap-1 text-primary">
                        <GripVertical className="h-3.5 w-3.5 opacity-60" />#{idx + 1}
                      </span>
                      <span className="text-[10px] bg-muted/60 px-1.5 py-0.5 rounded text-muted-foreground">
                        Orig Page {p.originalPageNum}
                      </span>
                    </div>

                    {/* Live Page Visual Thumbnail */}
                    <div className="relative w-full h-44 flex items-center justify-center rounded-lg bg-gray-200 dark:bg-gray-800 border border-border/50 overflow-hidden p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.thumbnailUrl}
                        alt={`Page ${p.originalPageNum}`}
                        style={{ transform: `rotate(${p.rotation}deg)` }}
                        className="max-h-full max-w-full object-contain shadow-xs transition-transform duration-300"
                      />
                      {p.rotation !== 0 && (
                        <div className="absolute top-1 right-1 bg-primary text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow">
                          {p.rotation}°
                        </div>
                      )}
                    </div>

                    {/* Interactive Action Bar: Rotate, Move, Duplicate, Delete */}
                    <div className="grid grid-cols-5 gap-1 w-full pt-1 border-t border-border/40">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-full rounded text-muted-foreground hover:text-foreground"
                        title="Rotate Left 90°"
                        onClick={() => rotatePage(idx, "ccw")}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-full rounded text-muted-foreground hover:text-foreground"
                        title="Rotate Right 90°"
                        onClick={() => rotatePage(idx, "cw")}
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-full rounded text-muted-foreground hover:text-foreground"
                        disabled={idx === 0}
                        title="Move Left"
                        onClick={() => moveLeft(idx)}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-full rounded text-muted-foreground hover:text-foreground"
                        disabled={idx === pages.length - 1}
                        title="Move Right"
                        onClick={() => moveRight(idx)}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-full rounded text-destructive hover:bg-destructive/10"
                        title="Delete Page"
                        onClick={() => deletePage(idx)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {!outputUrl ? (
                <Button
                  onClick={saveOrganizedPdf}
                  disabled={isProcessing || pages.length === 0}
                  className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white hover:opacity-95 transition-opacity"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                      Saving & Exporting Organized PDF...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Save & Download PDF ({pages.length} Pages)
                    </>
                  )}
                </Button>
              ) : (
                <Card className="border-emerald-500/40 bg-emerald-500/5 p-6 text-center space-y-4 animate-fade-in-up">
                  <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-8 w-8 animate-success-pop" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-foreground">PDF Organized Successfully!</h4>
                    <p className="text-sm text-muted-foreground mt-1 font-medium">
                      Pages: {pages.length} • Size: {formatFileSize(outputSize)}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
                      <Download className="h-5 w-5" />
                      Download Organized PDF
                    </Button>
                    <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6 font-semibold">
                      Organize Again
                    </Button>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive font-medium flex items-center gap-2">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}