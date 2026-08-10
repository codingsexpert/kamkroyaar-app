"use client"

import { useCallback, useState, useRef, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import {
  Upload,
  FileText,
  Download,
  Sparkles,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Save,
  Trash2,
  Plus,
  ImageIcon,
  Minus,
  Move,
  Palette,
  Highlighter,
  PenTool,
  Square,
  Circle as CircleIcon,
  ArrowRight,
  Type,
  Undo2,
  Eraser,
  Sliders,
  Check,
  MousePointer,
} from "lucide-react"
import { Document, Packer, Paragraph, TextRun } from "docx"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { formatFileSize } from "@/lib/file-utils"

type MarkupTool = "select" | "pen" | "highlighter" | "text" | "rectangle" | "circle" | "arrow"

interface Point {
  xPercent: number
  yPercent: number
}

interface DrawingPath {
  id: string
  pageNum: number
  tool: MarkupTool
  points: Point[]
  color: string
  strokeWidth: number
  opacity: number
}

interface TextAnnotation {
  id: string
  pageNum: number
  text: string
  xPercent: number
  yPercent: number
  fontSize: number
  color: string
  bgColor: string
  fontWeight: "normal" | "bold"
}

const colorPresets = [
  { label: "Red Ink", value: "#EF4444" },
  { label: "Apple Blue", value: "#2563EB" },
  { label: "Neon Yellow", value: "#FFE600" },
  { label: "Neon Green", value: "#10B981" },
  { label: "Pink Marker", value: "#EC4899" },
  { label: "Orange", value: "#F97316" },
  { label: "Purple", value: "#8B5CF6" },
  { label: "Black Ink", value: "#000000" },
  { label: "White", value: "#FFFFFF" },
]

export function PdfToWord() {
  const [file, setFile] = useState<File | null>(null)
  const [totalPagesCount, setTotalPagesCount] = useState<number>(0)
  
  const [isProcessing, setIsProcessing] = useState(false)
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [progressStatus, setProgressStatus] = useState<string>("")
  
  // Markup Toolbar States
  const [activeTool, setActiveTool] = useState<MarkupTool>("pen")
  const [activeColor, setActiveColor] = useState<string>("#EF4444") // Default Red Pen
  const [activeStrokeWidth, setActiveStrokeWidth] = useState<number>(3)
  const [activeOpacity, setActiveOpacity] = useState<number>(0.85)

  // Markup Storage
  const [drawingPaths, setDrawingPaths] = useState<DrawingPath[]>([])
  const [textAnnotations, setTextAnnotations] = useState<TextAnnotation[]>([])
  const [selectedTextId, setSelectedTextId] = useState<{ pageNum: number; itemId: string } | null>(null)

  // Active drawing in progress
  const [currentDrawing, setCurrentDrawing] = useState<{ pageNum: number; points: Point[] } | null>(null)

  const [error, setError] = useState<string | null>(null)

  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const containerRefs = useRef<(HTMLDivElement | null)[]>([])
  const loadedImageRef = useRef<HTMLImageElement | null>(null)

  // Load PDF or Image File into Visual Canvas
  const loadDocumentFile = async (selectedFile: File) => {
    setIsProcessing(true)
    setError(null)
    setDrawingPaths([])
    setTextAnnotations([])
    setSelectedTextId(null)
    setProgressPercent(15)

    const isImage = selectedFile.type.startsWith("image/")

    if (isImage) {
      setProgressStatus("Loading Image File...")
      try {
        const url = URL.createObjectURL(selectedFile)
        const img = new window.Image()
        img.src = url
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve()
          img.onerror = (e) => reject(e)
        })

        loadedImageRef.current = img
        setTotalPagesCount(1)
        setProgressPercent(70)

        setTimeout(() => {
          const canvasEl = canvasRefs.current[0]
          if (canvasEl) {
            canvasEl.width = img.naturalWidth
            canvasEl.height = img.naturalHeight
            const ctx = canvasEl.getContext("2d", { willReadFrequently: true })
            if (ctx) {
              ctx.drawImage(img, 0, 0)
            }
          }
          setProgressPercent(100)
          setProgressStatus("Loaded! Use the Markup Toolbar to draw freehand, highlight & annotate.")
        }, 100)
      } catch (err) {
        console.error("Image load error:", err)
        setError("Failed to load image file.")
      } finally {
        setIsProcessing(false)
      }
      return
    }

    // PDF Processing
    setProgressStatus("Loading PDF Document...")
    try {
      const arrayBuffer = await selectedFile.arrayBuffer()
      
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      try {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"
      } catch (e) {
        pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.7.284/build/pdf.worker.min.mjs"
      }

      let pdf: any = null
      try {
        const loadingTask = pdfjs.getDocument({
          data: new Uint8Array(arrayBuffer.slice(0)),
          useWorkerFetch: false,
          isEvalSupported: false,
          disableStream: true,
          disableAutoFetch: true,
          disableFontFace: true,
        } as any)
        pdf = await loadingTask.promise
      } catch (err1) {
        console.warn("Primary PDF loading failed, trying workerless fallback:", err1)
        const fallbackTask = pdfjs.getDocument({
          data: new Uint8Array(arrayBuffer.slice(0)),
          disableWorker: true,
          disableStream: true,
          disableAutoFetch: true,
        } as any)
        pdf = await fallbackTask.promise
      }

      if (!pdf) throw new Error("Could not load PDF document structure.")

      const totalPages = pdf.numPages
      setTotalPagesCount(totalPages)

      setProgressPercent(60)
      setProgressStatus("Rendering Visual PDF Pages...")

      setTimeout(async () => {
        for (let i = 1; i <= totalPages; i++) {
          const percent = Math.round(60 + (i / totalPages) * 35)
          setProgressPercent(percent)
          setProgressStatus(`Rendering Page ${i} of ${totalPages}...`)

          const canvasEl = canvasRefs.current[i - 1]
          if (canvasEl) {
            try {
              const page = await pdf.getPage(i)
              const viewport = page.getViewport({ scale: 1.5 })
              canvasEl.width = viewport.width
              canvasEl.height = viewport.height
              const ctx = canvasEl.getContext("2d", { willReadFrequently: true })
              if (ctx) {
                await page.render({ canvasContext: ctx, viewport }).promise
              }
            } catch (renderErr) {
              console.warn(`Canvas render error on Page ${i}:`, renderErr)
            }
          }
        }
        setProgressPercent(100)
        setProgressStatus("All Pages Loaded! Use the Markup Toolbar to draw freehand, highlight & annotate.")
      }, 100)
    } catch (err: any) {
      console.error("PDF Load Error:", err)
      setError("Failed to load PDF pages. Please check if the file is valid.")
    } finally {
      setIsProcessing(false)
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null)
    if (acceptedFiles.length === 0) return
    const selectedFile = acceptedFiles[0]
    setFile(selectedFile)
    loadDocumentFile(selectedFile)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isProcessing,
  })

  const resetAll = () => {
    setFile(null)
    setTotalPagesCount(0)
    setDrawingPaths([])
    setTextAnnotations([])
    setSelectedTextId(null)
    setError(null)
    setProgressPercent(0)
    setProgressStatus("")
    loadedImageRef.current = null
  }

  // Handle Freehand Drawing & Shape Placement
  const handlePointerDown = (pageNum: number, e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (activeTool === "select") return
    const container = containerRefs.current[pageNum - 1]
    if (!container) return

    const rect = container.getBoundingClientRect()
    const clientX = "touches" in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const clientY = "touches" in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY

    const xPercent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    const yPercent = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))

    if (activeTool === "text") {
      const newText: TextAnnotation = {
        id: Math.random().toString(36).substring(2, 9),
        pageNum,
        text: "Type Text Here",
        xPercent,
        yPercent,
        fontSize: 22,
        color: activeColor,
        bgColor: "transparent",
        fontWeight: "bold",
      }
      setTextAnnotations((prev) => [...prev, newText])
      setSelectedTextId({ pageNum, itemId: newText.id })
      return
    }

    setCurrentDrawing({
      pageNum,
      points: [{ xPercent, yPercent }],
    })
  }

  const handlePointerMove = (pageNum: number, e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!currentDrawing || currentDrawing.pageNum !== pageNum) return
    const container = containerRefs.current[pageNum - 1]
    if (!container) return

    const rect = container.getBoundingClientRect()
    const clientX = "touches" in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX
    const clientY = "touches" in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY

    const xPercent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
    const yPercent = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100))

    setCurrentDrawing((prev) =>
      prev ? { ...prev, points: [...prev.points, { xPercent, yPercent }] } : null
    )
  }

  const handlePointerUp = (pageNum: number) => {
    if (!currentDrawing || currentDrawing.pageNum !== pageNum) return

    if (currentDrawing.points.length > 0) {
      const newPath: DrawingPath = {
        id: Math.random().toString(36).substring(2, 9),
        pageNum,
        tool: activeTool,
        points: currentDrawing.points,
        color: activeColor,
        strokeWidth: activeTool === "highlighter" ? activeStrokeWidth * 3.5 : activeStrokeWidth,
        opacity: activeTool === "highlighter" ? 0.45 : activeOpacity,
      }
      setDrawingPaths((prev) => [...prev, newPath])
    }

    setCurrentDrawing(null)
  }

  const undoLastMarkup = () => {
    if (drawingPaths.length > 0) {
      setDrawingPaths((prev) => prev.slice(0, -1))
    } else if (textAnnotations.length > 0) {
      setTextAnnotations((prev) => prev.slice(0, -1))
    }
  }

  const clearAllMarkups = () => {
    setDrawingPaths([])
    setTextAnnotations([])
    setSelectedTextId(null)
  }

  // Stamp Drawing Paths & Text Annotations onto PDF using pdf-lib
  const downloadModifiedPdf = async () => {
    if (!file) return
    setIsProcessing(true)
    setError(null)
    setProgressStatus("Baking Markup Annotations & Exporting PDF...")

    try {
      const isImage = file.type.startsWith("image/")

      if (isImage && loadedImageRef.current) {
        const pdfDoc = await PDFDocument.create()
        const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
        const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica)

        const imageBytes = await file.arrayBuffer()
        let pdfImage: any = null
        if (file.type.includes("png")) {
          pdfImage = await pdfDoc.embedPng(imageBytes)
        } else {
          pdfImage = await pdfDoc.embedJpg(imageBytes)
        }

        const page = pdfDoc.addPage([pdfImage.width, pdfImage.height])
        page.drawImage(pdfImage, { x: 0, y: 0, width: pdfImage.width, height: pdfImage.height })

        // Bake Drawing Paths
        drawingPaths.filter(p => p.pageNum === 1).forEach((pathItem) => {
          if (pathItem.points.length < 2) return
          const hex = pathItem.color.replace("#", "")
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0

          for (let i = 1; i < pathItem.points.length; i++) {
            const p1 = pathItem.points[i - 1]
            const p2 = pathItem.points[i]

            const x1 = (p1.xPercent / 100) * pdfImage.width
            const y1 = pdfImage.height - (p1.yPercent / 100) * pdfImage.height
            const x2 = (p2.xPercent / 100) * pdfImage.width
            const y2 = pdfImage.height - (p2.yPercent / 100) * pdfImage.height

            page.drawLine({
              start: { x: x1, y: y1 },
              end: { x: x2, y: y2 },
              thickness: pathItem.strokeWidth * 1.5,
              color: rgb(r, g, b),
              opacity: pathItem.opacity,
            })
          }
        })

        // Bake Text Annotations
        textAnnotations.filter(t => t.pageNum === 1).forEach((txt) => {
          if (!txt.text.trim()) return
          const xPdf = (txt.xPercent / 100) * pdfImage.width
          const fontSizePdf = txt.fontSize * 1.25
          const yPdf = pdfImage.height - (txt.yPercent / 100) * pdfImage.height - fontSizePdf

          const hex = txt.color.replace("#", "")
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0

          page.drawText(txt.text, {
            x: xPdf,
            y: Math.max(10, yPdf),
            size: fontSizePdf,
            font: fontBold,
            color: rgb(r, g, b),
          })
        })

        const pdfBytes = await pdfDoc.save()
        const blob = new Blob([pdfBytes], { type: "application/pdf" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${file.name.replace(/\.[^/.]+$/, "")}_marked.pdf`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 200)
        setProgressStatus("Annotated PDF Exported Successfully!")
        return
      }

      // Standard PDF Document
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

      for (let pNum = 1; pNum <= pdfDoc.getPageCount(); pNum++) {
        const pageIndex = pNum - 1
        const page = pdfDoc.getPage(pageIndex)
        const { width, height } = page.getSize()

        // 1. Bake Drawing Paths
        drawingPaths.filter(p => p.pageNum === pNum).forEach((pathItem) => {
          if (pathItem.points.length < 2) return
          const hex = pathItem.color.replace("#", "")
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0

          for (let i = 1; i < pathItem.points.length; i++) {
            const p1 = pathItem.points[i - 1]
            const p2 = pathItem.points[i]

            const x1 = (p1.xPercent / 100) * width
            const y1 = height - (p1.yPercent / 100) * height
            const x2 = (p2.xPercent / 100) * width
            const y2 = height - (p2.yPercent / 100) * height

            page.drawLine({
              start: { x: x1, y: y1 },
              end: { x: x2, y: y2 },
              thickness: pathItem.strokeWidth,
              color: rgb(r, g, b),
              opacity: pathItem.opacity,
            })
          }
        })

        // 2. Bake Text Annotations
        textAnnotations.filter(t => t.pageNum === pNum).forEach((txt) => {
          if (!txt.text.trim()) return
          const xPdf = (txt.xPercent / 100) * width
          const yPdf = height - (txt.yPercent / 100) * height - txt.fontSize

          const hex = txt.color.replace("#", "")
          const r = parseInt(hex.substring(0, 2), 16) / 255 || 0
          const g = parseInt(hex.substring(2, 4), 16) / 255 || 0
          const b = parseInt(hex.substring(4, 6), 16) / 255 || 0

          page.drawText(txt.text, {
            x: xPdf,
            y: Math.max(10, yPdf),
            size: txt.fontSize,
            font: fontBold,
            color: rgb(r, g, b),
          })
        })
      }

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}_marked.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 200)
      setProgressStatus("Annotated PDF Exported Successfully!")
    } catch (err) {
      console.error("PDF Export error:", err)
      setError("Failed to export annotated PDF.")
    } finally {
      setIsProcessing(false)
    }
  }

  // Export Highlighted Image as PNG
  const downloadEditedImage = () => {
    const canvasEl = canvasRefs.current[0]
    if (!canvasEl || !file) return

    try {
      const exportCanvas = document.createElement("canvas")
      exportCanvas.width = canvasEl.width
      exportCanvas.height = canvasEl.height
      const ctx = exportCanvas.getContext("2d")
      if (!ctx) return

      ctx.drawImage(canvasEl, 0, 0)

      // Draw Paths
      drawingPaths.filter(p => p.pageNum === 1).forEach((pathItem) => {
        if (pathItem.points.length < 2) return
        ctx.save()
        ctx.strokeStyle = pathItem.color
        ctx.lineWidth = pathItem.strokeWidth * (exportCanvas.width / 600)
        ctx.globalAlpha = pathItem.opacity
        ctx.lineCap = "round"
        ctx.lineJoin = "round"

        ctx.beginPath()
        const startX = (pathItem.points[0].xPercent / 100) * exportCanvas.width
        const startY = (pathItem.points[0].yPercent / 100) * exportCanvas.height
        ctx.moveTo(startX, startY)

        for (let i = 1; i < pathItem.points.length; i++) {
          const pt = pathItem.points[i]
          ctx.lineTo((pt.xPercent / 100) * exportCanvas.width, (pt.yPercent / 100) * exportCanvas.height)
        }
        ctx.stroke()
        ctx.restore()
      })

      // Draw Text Annotations
      textAnnotations.filter(t => t.pageNum === 1).forEach((txt) => {
        if (!txt.text.trim()) return
        const x = (txt.xPercent / 100) * exportCanvas.width
        const y = (txt.yPercent / 100) * exportCanvas.height
        const fontSizePx = txt.fontSize * 1.3

        ctx.save()
        ctx.font = `bold ${fontSizePx}px sans-serif`
        ctx.textBaseline = "top"
        ctx.fillStyle = txt.color
        ctx.fillText(txt.text, x, y)
        ctx.restore()
      })

      const url = exportCanvas.toDataURL("image/png")
      const a = document.createElement("a")
      a.href = url
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}_marked.png`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (e) {
      console.error("Image Export Error:", e)
      setError("Failed to export image.")
    }
  }

  // Export Text Annotations as Genuine Word (.docx) Document
  const downloadDocx = async () => {
    if (!file) return

    try {
      const docParagraphs: Paragraph[] = [
        new Paragraph({
          children: [
            new TextRun({
              text: `--- ANNOTATED DOCUMENT NOTES (${file.name}) ---`,
              bold: true,
              size: 24,
              color: "2563EB",
            }),
          ],
          spacing: { before: 240, after: 120 },
        }),
      ]

      textAnnotations.forEach((item) => {
        docParagraphs.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `[Page ${item.pageNum}] ${item.text}`,
                size: 22,
              }),
            ],
            spacing: { after: 80 },
          })
        )
      })

      const doc = new Document({
        sections: [
          {
            properties: {},
            children: docParagraphs,
          },
        ],
      })

      const blob = await Packer.toBlob(doc)
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}_notes.docx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 200)
    } catch (err) {
      console.error("Docx generation error:", err)
      setError("Failed to generate Word document.")
    }
  }

  return (
    <Card className="rounded-3xl border-white/60 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 shadow-2xl backdrop-blur-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-500 text-white shadow-md shadow-pink-500/25">
              <PenTool className="h-5 w-5 font-black" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-foreground tracking-tight">
                PDF &amp; Image Markup Studio
              </h2>
              <p className="text-[11px] text-muted-foreground font-medium">
                Freehand Pen, Neon Highlighter &amp; Text Annotator • Export as PDF, PNG or Word
              </p>
            </div>
          </div>
          {file && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetAll}
              disabled={isProcessing}
              className="rounded-full text-xs font-bold border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Change File
            </Button>
          )}
        </div>

        {/* Upload Dropzone */}
        {!file && (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? "border-rose-500 bg-rose-500/10 scale-[1.01]"
                : "border-rose-500/30 hover:border-rose-500/60 bg-rose-500/5 hover:bg-rose-500/10"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-rose-500 via-pink-500 to-amber-500 text-white shadow-lg shadow-pink-500/25 mb-4">
              <PenTool className="h-8 w-8 font-black" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-foreground mb-1">
              Select or Drop PDF Document or Image
            </h3>
            <p className="text-xs text-muted-foreground font-medium max-w-sm mx-auto mb-3">
              Supports PDF, JPG, PNG, and WebP files. Freehand draw, highlight &amp; annotate directly on pages!
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1 text-[10px] font-black text-rose-600 dark:text-rose-400">
              <Sparkles className="h-3 w-3" /> Floating Glass Markup Toolbar
            </span>
          </div>
        )}

        {/* Selected File & Action */}
        {file && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-3 rounded-xl bg-pink-500/10 text-pink-600 dark:text-pink-400 shrink-0">
                  {file.type.startsWith("image/") ? <ImageIcon className="h-6 w-6" /> : <FileText className="h-6 w-6" />}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">
                    {formatFileSize(file.size)} • {file.type.startsWith("image/") ? "Image File" : `${totalPagesCount} Pages PDF`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  onClick={downloadModifiedPdf}
                  disabled={isProcessing}
                  className="rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-md gap-1.5"
                >
                  <Save className="h-4 w-4" /> Download PDF
                </Button>

                {file.type.startsWith("image/") && (
                  <Button
                    onClick={downloadEditedImage}
                    className="rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md gap-1.5"
                  >
                    <Download className="h-4 w-4" /> Download Image (.png)
                  </Button>
                )}

                <Button
                  onClick={downloadDocx}
                  variant="outline"
                  size="sm"
                  className="rounded-xl text-xs font-bold border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" /> Download Word (.docx)
                </Button>
              </div>
            </div>

            {/* Progress Bar */}
            {isProcessing && (
              <div className="space-y-2 p-4 rounded-2xl border border-pink-500/30 bg-pink-500/5 animate-fade-in">
                <div className="flex items-center justify-between text-xs font-bold text-pink-600 dark:text-pink-400">
                  <span className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    {progressStatus}
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} className="h-2 bg-pink-500/20" />
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* FLOATING GLASS MARKUP TOOLBAR */}
            <div className="sticky top-20 z-40 p-3 sm:p-4 rounded-3xl border border-white/70 dark:border-white/10 bg-slate-900/90 text-white shadow-2xl backdrop-blur-2xl space-y-3 animate-fade-in">
              <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-800 pb-3">
                {/* Tool Selector Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <button
                    type="button"
                    onClick={() => setActiveTool("pen")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      activeTool === "pen"
                        ? "bg-rose-500 text-white shadow-md shadow-rose-500/30"
                        : "bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <PenTool className="h-4 w-4" /> Freehand Pen
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTool("highlighter")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      activeTool === "highlighter"
                        ? "bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/30"
                        : "bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <Highlighter className="h-4 w-4" /> Highlighter Marker
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTool("text")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                      activeTool === "text"
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                        : "bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-800"
                    }`}
                  >
                    <Type className="h-4 w-4" /> Text Box
                  </button>
                </div>

                {/* Undo & Clear Controls */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={undoLastMarkup}
                    disabled={drawingPaths.length === 0 && textAnnotations.length === 0}
                    className="h-8 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 gap-1"
                  >
                    <Undo2 className="h-3.5 w-3.5" /> Undo
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllMarkups}
                    disabled={drawingPaths.length === 0 && textAnnotations.length === 0}
                    className="h-8 text-xs font-bold text-rose-400 hover:bg-rose-500/20 gap-1"
                  >
                    <Eraser className="h-3.5 w-3.5" /> Clear All
                  </Button>
                </div>
              </div>

              {/* Color Swatches & Stroke Width Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                {/* Color Swatches */}
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Ink / Marker Color
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <input
                      type="color"
                      value={activeColor}
                      onChange={(e) => setActiveColor(e.target.value)}
                      className="h-7 w-8 p-0 rounded-md border border-slate-700 cursor-pointer bg-transparent shrink-0"
                      title="Custom Color Picker"
                    />
                    {colorPresets.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setActiveColor(c.value)}
                        style={{ backgroundColor: c.value }}
                        className={`h-7 w-7 rounded-full border-2 transition-transform shrink-0 ${
                          activeColor === c.value
                            ? "border-cyan-400 scale-110 shadow-md ring-2 ring-cyan-400/50"
                            : "border-slate-700 hover:scale-105"
                        }`}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>

                {/* Stroke Weight */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <span>Stroke Weight</span>
                    <span className="text-cyan-400 font-mono text-[11px]">{activeStrokeWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={16}
                    value={activeStrokeWidth}
                    onChange={(e) => setActiveStrokeWidth(parseInt(e.target.value) || 3)}
                    className="w-full h-2 rounded-lg accent-cyan-400 bg-slate-800 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Direct Visual PDF / Image Page Cards Stack */}
            <div className="space-y-8">
              {totalPagesCount > 0 &&
                Array.from({ length: totalPagesCount }, (_, idx) => ({ pageNum: idx + 1 })).map((pa, idx) => (
                  <div
                    key={pa.pageNum}
                    className="rounded-3xl border border-white/60 dark:border-white/10 bg-white/80 dark:bg-slate-900/80 p-5 shadow-2xl backdrop-blur-xl space-y-4 transition-all hover:border-pink-500/40"
                  >
                    {/* Page Header */}
                    <div className="flex items-center justify-between border-b border-border/40 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white font-black text-xs shadow-xs">
                          {pa.pageNum}
                        </span>
                        <span className="text-xs font-black text-foreground">
                          {file.type.startsWith("image/") ? "Visual Image Document" : `Visual PDF Page ${pa.pageNum} of ${totalPagesCount}`}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        Click &amp; drag to draw, highlight or place text boxes
                      </span>
                    </div>

                    {/* Interactive Canvas Container */}
                    <div
                      ref={(el) => {
                        containerRefs.current[idx] = el
                      }}
                      onMouseDown={(e) => handlePointerDown(pa.pageNum, e)}
                      onMouseMove={(e) => handlePointerMove(pa.pageNum, e)}
                      onMouseUp={() => handlePointerUp(pa.pageNum)}
                      onTouchStart={(e) => handlePointerDown(pa.pageNum, e)}
                      onTouchMove={(e) => handlePointerMove(pa.pageNum, e)}
                      onTouchEnd={() => handlePointerUp(pa.pageNum)}
                      className={`relative rounded-2xl overflow-hidden border border-border/50 bg-slate-950 flex flex-col items-center shadow-inner select-none ${
                        activeTool === "pen"
                          ? "cursor-crosshair"
                          : activeTool === "highlighter"
                          ? "cursor-crosshair"
                          : activeTool === "text"
                          ? "cursor-text"
                          : "cursor-default"
                      }`}
                    >
                      {/* Visual Rendered Canvas */}
                      <div className="w-full bg-slate-900/50 p-2 sm:p-4 flex justify-center overflow-x-auto">
                        <canvas
                          ref={(el) => {
                            canvasRefs.current[idx] = el
                          }}
                          className="max-w-full h-auto object-contain rounded-xl shadow-lg border border-white/10"
                        />
                      </div>

                      {/* SVG Overlay Layer for Freehand Pen & Highlighter Drawings.
                          viewBox="0 0 100 100" + preserveAspectRatio="none" lets us use plain percent
                          numbers as SVG coordinates, making strokes always visible and correctly positioned. */}
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none"
                      >
                        {/* Completed Paths */}
                        {drawingPaths
                          .filter((p) => p.pageNum === pa.pageNum)
                          .map((pathItem) => {
                            if (pathItem.points.length < 2) return null
                            const d = pathItem.points.reduce((acc, pt, i) =>
                              i === 0
                                ? `M ${pt.xPercent.toFixed(3)} ${pt.yPercent.toFixed(3)}`
                                : `${acc} L ${pt.xPercent.toFixed(3)} ${pt.yPercent.toFixed(3)}`
                            , "")

                            return (
                              <path
                                key={pathItem.id}
                                d={d}
                                fill="none"
                                stroke={pathItem.color}
                                strokeWidth={pathItem.strokeWidth * 0.4}
                                strokeOpacity={pathItem.opacity}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                vectorEffect="non-scaling-stroke"
                              />
                            )
                          })}

                        {/* Current Active Path being Drawn */}
                        {currentDrawing &&
                          currentDrawing.pageNum === pa.pageNum &&
                          currentDrawing.points.length > 1 && (
                            <path
                              d={currentDrawing.points.reduce((acc, pt, i) =>
                                i === 0
                                  ? `M ${pt.xPercent.toFixed(3)} ${pt.yPercent.toFixed(3)}`
                                  : `${acc} L ${pt.xPercent.toFixed(3)} ${pt.yPercent.toFixed(3)}`
                              , "")}
                              fill="none"
                              stroke={activeColor}
                              strokeWidth={(activeTool === "highlighter" ? activeStrokeWidth * 1.4 : activeStrokeWidth * 0.4)}
                              strokeOpacity={activeTool === "highlighter" ? 0.45 : activeOpacity}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              vectorEffect="non-scaling-stroke"
                            />
                          )}
                      </svg>

                      {/* Editable Text Annotations Layer */}
                      <div className="absolute inset-0 pointer-events-none p-4">
                        {textAnnotations
                          .filter((t) => t.pageNum === pa.pageNum)
                          .map((txt) => (
                            <div
                              key={txt.id}
                              style={{
                                left: `${txt.xPercent}%`,
                                top: `${txt.yPercent}%`,
                              }}
                              className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 bg-slate-900/90 border border-slate-700 p-1 rounded-lg shadow-xl"
                            >
                              <input
                                type="text"
                                value={txt.text}
                                onChange={(e) => {
                                  const val = e.target.value
                                  setTextAnnotations((prev) =>
                                    prev.map((t) => (t.id === txt.id ? { ...t, text: val } : t))
                                  )
                                }}
                                style={{
                                  color: txt.color,
                                  fontSize: `${txt.fontSize}px`,
                                }}
                                className="bg-transparent px-1.5 py-0.5 focus:outline-none font-bold min-w-[60px]"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setTextAnnotations((prev) => prev.filter((t) => t.id !== txt.id))
                                }}
                                className="h-4 w-4 rounded-full bg-rose-500/30 text-rose-300 hover:bg-rose-500 hover:text-white flex items-center justify-center text-[10px] font-black transition-colors shrink-0"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
