"use client"

import { useCallback, useState, useEffect, useRef } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib"
import {
  Upload,
  X,
  Download,
  FileText,
  Stamp,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Move,
  RotateCw,
  Maximize2,
  Layers,
  Edit3,
  Check,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { formatFileSize } from "@/lib/file-utils"

interface WmPos {
  xPercent: number // 0 to 100
  yPercent: number // 0 to 100
}

type PageTargetMode = "all" | "first" | "last" | "custom"

export function PdfWatermark() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null)

  // Watermark Customization State
  const [watermarkText, setWatermarkText] = useState<string>("CONFIDENTIAL")
  const [opacity, setOpacity] = useState<number>(0.35)
  const [fontSize, setFontSize] = useState<number>(44)
  const [rotationAngle, setRotationAngle] = useState<number>(45)
  const [colorHex, setColorHex] = useState<string>("#dc2626") // Dark Red default

  // Page Target Selection State
  const [pageMode, setPageMode] = useState<PageTargetMode>("all")
  const [customPagesInput, setCustomPagesInput] = useState<string>("1, 2, 3")
  const [totalPagesCount, setTotalPagesCount] = useState<number>(0)

  // Interactive Drag, Rotate & Resize Positioning State
  const [wmPos, setWmPos] = useState<WmPos>({ xPercent: 20, yPercent: 40 })
  const [isDraggingWm, setIsDraggingWm] = useState(false)
  const [isRotatingWm, setIsRotatingWm] = useState(false)
  const [isResizingWm, setIsResizingWm] = useState(false)
  const [isPositionLocked, setIsPositionLocked] = useState(false)

  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)

  const previewContainerRef = useRef<HTMLDivElement | null>(null)
  const wmRef = useRef<HTMLDivElement | null>(null)
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const wmCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const initialResizeRef = useRef<{ clientX: number; fontStart: number }>({ clientX: 0, fontStart: 44 })
  const rafRef = useRef<number | null>(null)

  // Invalidate previous output so user can re-apply watermark dynamically
  const invalidateOutput = useCallback(() => {
    if (outputUrl) {
      setOutputUrl(null)
    }
  }, [outputUrl])

  // Load PDF Page 1 Preview & Total Pages Count
  const loadPdfPreview = async (pdfFile: File) => {
    try {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

      const arrayBuffer = await pdfFile.arrayBuffer()
      const loadingTask = pdfjs.getDocument({
        data: new Uint8Array(arrayBuffer.slice(0)),
        useWorkerFetch: false,
      } as any)
      const pdf = await loadingTask.promise
      setTotalPagesCount(pdf.numPages)

      const page = await pdf.getPage(1)
      const viewport = page.getViewport({ scale: 1.2 })

      const canvas = document.createElement("canvas")
      canvas.width = Math.floor(viewport.width)
      canvas.height = Math.floor(viewport.height)
      const context = canvas.getContext("2d")

      if (context) {
        await page.render({ canvasContext: context, viewport, canvas } as any).promise
        setPdfPreviewUrl(canvas.toDataURL("image/png"))
      }
    } catch (err) {
      console.warn("Failed to generate PDF page preview:", err)
    }
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)
    setIsPositionLocked(false)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    const pdfFile = acceptedFiles[0]
    setFile(pdfFile)
    await loadPdfPreview(pdfFile)
  }, [])

  // Parse Target Page Indices (0-indexed)
  const parseTargetPageIndices = (totalPages: number): Set<number> => {
    const indices = new Set<number>()

    if (pageMode === "all") {
      for (let i = 0; i < totalPages; i++) indices.add(i)
    } else if (pageMode === "first") {
      indices.add(0)
    } else if (pageMode === "last") {
      indices.add(totalPages - 1)
    } else if (pageMode === "custom") {
      const parts = customPagesInput.split(",")
      for (const part of parts) {
        const trimmed = part.trim()
        if (trimmed.includes("-")) {
          const [startStr, endStr] = trimmed.split("-")
          const start = parseInt(startStr, 10)
          const end = parseInt(endStr, 10)
          if (!isNaN(start) && !isNaN(end)) {
            for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
              if (p >= 1 && p <= totalPages) {
                indices.add(p - 1)
              }
            }
          }
        } else {
          const pageNum = parseInt(trimmed, 10)
          if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
            indices.add(pageNum - 1)
          }
        }
      }
    }

    return indices
  }

  // 1. Move Drag Handler
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (isRotatingWm || isResizingWm) return

    invalidateOutput()

    if ("touches" in e) {
      if (e.cancelable) e.preventDefault()
      e.stopPropagation()
    }

    let clientX = 0
    let clientY = 0
    if ("touches" in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else if ("clientX" in e) {
      clientX = (e as React.MouseEvent).clientX
      clientY = (e as React.MouseEvent).clientY
    }

    const currentTarget = e.currentTarget as HTMLElement
    const wmRect = currentTarget.getBoundingClientRect()
    dragOffsetRef.current = {
      x: clientX - wmRect.left,
      y: clientY - wmRect.top,
    }

    setIsDraggingWm(true)
  }

  const handleDragMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDraggingWm || !previewContainerRef.current) return

      if ("touches" in e && e.cancelable) {
        e.preventDefault()
      }

      const rect = previewContainerRef.current.getBoundingClientRect()
      let clientX = 0
      let clientY = 0

      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX
        clientY = (e as MouseEvent).clientY
      }

      const adjustedX = clientX - dragOffsetRef.current.x
      const adjustedY = clientY - dragOffsetRef.current.y

      let newX = ((adjustedX - rect.left) / rect.width) * 100
      let newY = ((adjustedY - rect.top) / rect.height) * 100

      newX = Math.max(0, Math.min(newX, 85))
      newY = Math.max(0, Math.min(newY, 90))

      if (rafRef.current) cancelAnimationFrame(rafRef.current)

      rafRef.current = requestAnimationFrame(() => {
        setWmPos({ xPercent: newX, yPercent: newY })
      })
    },
    [isDraggingWm]
  )

  const handleDragEnd = useCallback(() => {
    setIsDraggingWm(false)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [])

  // 2. Rotate Grab Handler
  const handleRotateStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    invalidateOutput()
    if ("touches" in e && e.cancelable) e.preventDefault()

    if (wmRef.current) {
      const rect = wmRef.current.getBoundingClientRect()
      wmCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
    setIsRotatingWm(true)
  }

  const handleRotateMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isRotatingWm) return
      if ("touches" in e && e.cancelable) e.preventDefault()

      let clientX = 0
      let clientY = 0
      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX
        clientY = (e as MouseEvent).clientY
      }

      const dx = clientX - wmCenterRef.current.x
      const dy = clientY - wmCenterRef.current.y
      let angle = Math.round(Math.atan2(dy, dx) * (180 / Math.PI)) + 90
      if (angle > 180) angle -= 360
      if (angle < -180) angle += 360

      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        setRotationAngle(angle)
      })
    },
    [isRotatingWm]
  )

  const handleRotateEnd = useCallback(() => {
    setIsRotatingWm(false)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [])

  // 3. Resize Grab Handler
  const handleResizeStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    invalidateOutput()
    if ("touches" in e && e.cancelable) e.preventDefault()

    let clientX = 0
    if ("touches" in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX
    } else if ("clientX" in e) {
      clientX = (e as React.MouseEvent).clientX
    }

    initialResizeRef.current = { clientX, fontStart: fontSize }
    setIsResizingWm(true)
  }

  const handleResizeMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isResizingWm) return
      if ("touches" in e && e.cancelable) e.preventDefault()

      let clientX = 0
      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX
      }

      const dx = clientX - initialResizeRef.current.clientX
      const newFontSize = Math.min(140, Math.max(16, Math.round(initialResizeRef.current.fontStart + dx * 0.4)))

      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(() => {
        setFontSize(newFontSize)
      })
    },
    [isResizingWm]
  )

  const handleResizeEnd = useCallback(() => {
    setIsResizingWm(false)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
  }, [])

  // Unified Event Listeners
  useEffect(() => {
    if (isDraggingWm) {
      window.addEventListener("mousemove", handleDragMove)
      window.addEventListener("mouseup", handleDragEnd)
      window.addEventListener("touchmove", handleDragMove, { passive: false })
      window.addEventListener("touchend", handleDragEnd)
    }
    if (isRotatingWm) {
      window.addEventListener("mousemove", handleRotateMove)
      window.addEventListener("mouseup", handleRotateEnd)
      window.addEventListener("touchmove", handleRotateMove, { passive: false })
      window.addEventListener("touchend", handleRotateEnd)
    }
    if (isResizingWm) {
      window.addEventListener("mousemove", handleResizeMove)
      window.addEventListener("mouseup", handleResizeEnd)
      window.addEventListener("touchmove", handleResizeMove, { passive: false })
      window.addEventListener("touchend", handleResizeEnd)
    }
    return () => {
      window.removeEventListener("mousemove", handleDragMove)
      window.removeEventListener("mouseup", handleDragEnd)
      window.removeEventListener("touchmove", handleDragMove)
      window.removeEventListener("touchend", handleDragEnd)
      window.removeEventListener("mousemove", handleRotateMove)
      window.removeEventListener("mouseup", handleRotateEnd)
      window.removeEventListener("touchmove", handleRotateMove)
      window.removeEventListener("touchend", handleRotateEnd)
      window.removeEventListener("mousemove", handleResizeMove)
      window.removeEventListener("mouseup", handleResizeEnd)
      window.removeEventListener("touchmove", handleResizeMove)
      window.removeEventListener("touchend", handleResizeEnd)
    }
  }, [
    isDraggingWm,
    handleDragMove,
    handleDragEnd,
    isRotatingWm,
    handleRotateMove,
    handleRotateEnd,
    isResizingWm,
    handleResizeMove,
    handleResizeEnd,
  ])

  const hexToRgb = (hex: string) => {
    const clean = hex.replace("#", "")
    const r = parseInt(clean.substring(0, 2), 16) / 255 || 0
    const g = parseInt(clean.substring(2, 4), 16) / 255 || 0
    const b = parseInt(clean.substring(4, 6), 16) / 255 || 0
    return rgb(r, g, b)
  }

  const setQuickPosition = (pos: "center" | "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "diagonal") => {
    invalidateOutput()
    if (pos === "center") {
      setWmPos({ xPercent: 30, yPercent: 45 })
      setRotationAngle(0)
    } else if (pos === "diagonal") {
      setWmPos({ xPercent: 15, yPercent: 40 })
      setRotationAngle(45)
    } else if (pos === "topLeft") {
      setWmPos({ xPercent: 5, yPercent: 5 })
      setRotationAngle(0)
    } else if (pos === "topRight") {
      setWmPos({ xPercent: 60, yPercent: 5 })
      setRotationAngle(0)
    } else if (pos === "bottomLeft") {
      setWmPos({ xPercent: 5, yPercent: 85 })
      setRotationAngle(0)
    } else if (pos === "bottomRight") {
      setWmPos({ xPercent: 60, yPercent: 85 })
      setRotationAngle(0)
    }
  }

  const applyWatermark = async () => {
    if (!file || !watermarkText) {
      setError("Please enter watermark text.")
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer.slice(0), { ignoreEncryption: true })
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
      const pages = pdfDoc.getPages()
      const totalPages = pages.length

      const targetIndices = parseTargetPageIndices(totalPages)
      if (targetIndices.size === 0) {
        setError("No valid target pages selected.")
        setIsProcessing(false)
        return
      }

      const textRgb = hexToRgb(colorHex)

      for (let i = 0; i < pages.length; i++) {
        if (!targetIndices.has(i)) continue

        const page = pages[i]
        const { width: pageW, height: pageH } = page.getSize()

        const drawX = (wmPos.xPercent / 100) * pageW
        const drawY = pageH - (wmPos.yPercent / 100) * pageH - fontSize / 2

        page.drawText(watermarkText, {
          x: Math.max(0, drawX),
          y: Math.max(0, drawY),
          size: fontSize,
          font,
          color: textRgb,
          opacity: opacity,
          rotate: degrees(rotationAngle),
        })
      }

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_watermarked.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err) {
      console.error(err)
      setError("Failed to apply watermark. Please check if file is valid.")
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
    setPdfPreviewUrl(null)
    setOutputUrl(null)
    setError(null)
    setIsPositionLocked(false)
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
              className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
            >
              <input {...getInputProps()} />
              <div
                className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${
                  isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"
                }`}
              >
                <Stamp className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-bold">
                {isDragActive ? "Drop PDF file here" : "Select PDF Document for Watermark"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                Add drag-and-drop watermarks, choose target pages (All, First, Last, or Custom Range)
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Header */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">
                    {formatFileSize(file.size)} • {totalPagesCount > 0 ? `${totalPagesCount} Pages Document` : "PDF File"}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={reset} className="text-xs font-semibold">
                Change File
              </Button>
            </CardContent>
          </Card>

          {/* Interactive Drag, Rotate & Resize Watermark Preview Canvas */}
          {pdfPreviewUrl && (
            <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Move className="h-4 w-4 text-primary animate-pulse" />
                  <span className="text-xs font-extrabold text-foreground">
                    Interactive Move, Rotate &amp; Resize Watermark Controls
                  </span>
                </div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Move className="h-3 w-3" />
                  <span>Drag to Move • Grab top stem to Rotate • Grab corner to Resize</span>
                </span>
              </div>

              {/* Main Interactive Preview Container */}
              <div
                ref={previewContainerRef}
                className="relative rounded-xl border border-border/80 overflow-hidden bg-gray-300 dark:bg-gray-900 select-none shadow-md flex items-center justify-center min-h-[300px]"
              >
                {/* PDF Page Canvas Image */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pdfPreviewUrl}
                  alt="PDF Page Preview"
                  className="w-full h-auto max-h-[500px] object-contain pointer-events-none block"
                />

                {/* Draggable, Rotatable, Resizable Watermark Badge */}
                {watermarkText && (
                  <div
                    ref={wmRef}
                    onMouseDown={!isPositionLocked ? handleDragStart : undefined}
                    onTouchStart={!isPositionLocked ? handleDragStart : undefined}
                    style={{
                      left: `${wmPos.xPercent}%`,
                      top: `${wmPos.yPercent}%`,
                      transform: `rotate(${rotationAngle}deg)`,
                      color: colorHex,
                      opacity: opacity,
                      fontSize: `${fontSize * 0.45}px`,
                    }}
                    className={`absolute p-2.5 rounded-lg border-2 backdrop-blur-xs touch-none select-none font-black tracking-wider whitespace-nowrap group ${
                      isPositionLocked
                        ? "border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/30 cursor-default transition-all duration-200"
                        : isDraggingWm || isRotatingWm || isResizingWm
                        ? "border-primary bg-primary/20 ring-4 ring-primary/40 shadow-2xl scale-[1.02] cursor-grabbing transition-none z-30"
                        : "border-primary bg-primary/10 shadow-lg hover:border-primary/80 cursor-grab transition-all duration-150 z-20"
                    }`}
                  >
                    {/* On-Canvas Rotate Handle */}
                    {!isPositionLocked && (
                      <div
                        onMouseDown={handleRotateStart}
                        onTouchStart={handleRotateStart}
                        className="absolute -top-7 left-1/2 -translate-x-1/2 h-6 w-6 rounded-full bg-primary text-white flex items-center justify-center shadow-lg cursor-alias hover:scale-110 active:scale-95 transition-transform touch-none"
                        title="Grab & spin to rotate watermark"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </div>
                    )}

                    {watermarkText}

                    {/* On-Canvas Resize Handle */}
                    {!isPositionLocked && (
                      <div
                        onMouseDown={handleResizeStart}
                        onTouchStart={handleResizeStart}
                        className="absolute -bottom-2 -right-2 h-5 w-5 rounded-md bg-primary text-white flex items-center justify-center shadow-lg cursor-nwse-resize hover:scale-110 active:scale-95 transition-transform touch-none"
                        title="Drag right/left to resize font size"
                      >
                        <Maximize2 className="h-3 w-3" />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Lock Position Button */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <Button
                  type="button"
                  variant={isPositionLocked ? "outline" : "default"}
                  onClick={() => setIsPositionLocked(!isPositionLocked)}
                  className={`w-full font-bold text-xs gap-2 ${
                    isPositionLocked
                      ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                      : "bg-primary text-white"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isPositionLocked ? "Position Locked (Click to Unlock)" : "Lock Watermark Position & Size Here"}
                </Button>
              </div>
            </Card>
          )}

          {/* Watermark Setup Controls: Text, Target Pages, Size, Opacity, Rotation, Color */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 space-y-5">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <Sliders className="h-4 w-4 text-primary" />
                <h3 className="font-extrabold text-sm text-foreground">Watermark Customization Controls</h3>
              </div>

              {/* Target Pages Selection Card */}
              <div className="space-y-2.5 p-3 rounded-xl border border-border/60 bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-primary" />
                    <Label className="text-xs font-bold text-foreground">Which Pages to Watermark?</Label>
                  </div>
                  {totalPagesCount > 0 && (
                    <span className="text-[10px] font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      Total: {totalPagesCount} Pages
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Button
                    type="button"
                    variant={pageMode === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setPageMode("all")
                      invalidateOutput()
                    }}
                    className="text-xs font-bold gap-1.5"
                  >
                    All Pages
                  </Button>
                  <Button
                    type="button"
                    variant={pageMode === "first" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setPageMode("first")
                      invalidateOutput()
                    }}
                    className="text-xs font-bold gap-1.5"
                  >
                    First Page Only
                  </Button>
                  <Button
                    type="button"
                    variant={pageMode === "last" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setPageMode("last")
                      invalidateOutput()
                    }}
                    className="text-xs font-bold gap-1.5"
                  >
                    Last Page Only
                  </Button>
                  <Button
                    type="button"
                    variant={pageMode === "custom" ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      setPageMode("custom")
                      invalidateOutput()
                    }}
                    className="text-xs font-bold gap-1.5"
                  >
                    Custom Pages
                  </Button>
                </div>

                {pageMode === "custom" && (
                  <div className="pt-2 space-y-1.5 animate-fade-in-up">
                    <Label className="text-xs font-bold">Custom Page Numbers / Range</Label>
                    <Input
                      placeholder="e.g. 1, 3, 5-8, 12"
                      value={customPagesInput}
                      onChange={(e) => {
                        invalidateOutput()
                        setCustomPagesInput(e.target.value)
                      }}
                      className="font-semibold text-xs"
                    />
                    <p className="text-[10px] text-muted-foreground">
                      Separate page numbers with commas (e.g., 1, 3, 5) or specify ranges (e.g., 2-5).
                    </p>
                  </div>
                )}
              </div>

              {/* Text & Color Row */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs font-bold">Watermark Text</Label>
                  <Input
                    placeholder="e.g. CONFIDENTIAL / DRAFT / DO NOT COPY"
                    value={watermarkText}
                    onChange={(e) => {
                      invalidateOutput()
                      setWatermarkText(e.target.value)
                    }}
                    className="font-semibold text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {["CONFIDENTIAL", "DRAFT", "DO NOT COPY", "APPROVED", "TOP SECRET"].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          invalidateOutput()
                          setWatermarkText(tag)
                        }}
                        className="text-[10px] font-extrabold px-2 py-0.5 rounded border border-border/60 bg-muted/60 hover:bg-primary/20 hover:text-primary transition-colors"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold">Watermark Color</Label>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-muted/80 text-primary">
                      {colorHex.toUpperCase()}
                    </span>
                  </div>

                  {/* Native HTML Color Wheel Picker + Live Hex Input */}
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={colorHex}
                      onChange={(e) => {
                        invalidateOutput()
                        setColorHex(e.target.value)
                      }}
                      className="w-12 h-10 p-1 cursor-pointer rounded-xl border border-border bg-card shadow-xs shrink-0"
                    />
                    <Input
                      type="text"
                      value={colorHex}
                      onChange={(e) => {
                        invalidateOutput()
                        setColorHex(e.target.value)
                      }}
                      placeholder="#dc2626"
                      className="font-mono text-xs font-bold uppercase tracking-wider"
                    />
                  </div>

                  {/* Rich 10 Color Swatch Palette with Active Selection Ring */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {[
                      { hex: "#dc2626", name: "Red" },
                      { hex: "#2563eb", name: "Royal Blue" },
                      { hex: "#059669", name: "Emerald Green" },
                      { hex: "#7c3aed", name: "Purple" },
                      { hex: "#ea580c", name: "Orange" },
                      { hex: "#ca8a04", name: "Yellow" },
                      { hex: "#e11d48", name: "Pink" },
                      { hex: "#0891b2", name: "Cyan" },
                      { hex: "#000000", name: "Black" },
                      { hex: "#475569", name: "Slate Grey" },
                    ].map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onClick={() => {
                          invalidateOutput()
                          setColorHex(c.hex)
                        }}
                        style={{ backgroundColor: c.hex }}
                        className={`h-6 w-6 rounded-full border transition-all ${
                          colorHex.toLowerCase() === c.hex.toLowerCase()
                            ? "ring-2 ring-primary ring-offset-2 ring-offset-background scale-110 border-white"
                            : "border-white/40 opacity-85 hover:opacity-100 hover:scale-105"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Sliders: Size, Opacity, Rotation */}
              <div className="grid gap-5 sm:grid-cols-3 pt-2 border-t border-border/40">
                {/* Size Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Font Size</span>
                    <span className="text-primary">{fontSize} px</span>
                  </div>
                  <Slider
                    min={18}
                    max={140}
                    step={2}
                    value={[fontSize]}
                    onValueChange={(val) => {
                      invalidateOutput()
                      setFontSize(val[0])
                    }}
                  />
                </div>

                {/* Opacity Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Opacity</span>
                    <span className="text-primary">{Math.round(opacity * 100)}%</span>
                  </div>
                  <Slider
                    min={0.05}
                    max={1.0}
                    step={0.05}
                    value={[opacity]}
                    onValueChange={(val) => {
                      invalidateOutput()
                      setOpacity(val[0])
                    }}
                  />
                </div>

                {/* Rotation Slider */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Rotation</span>
                    <span className="text-primary">{rotationAngle}°</span>
                  </div>
                  <Slider
                    min={-180}
                    max={180}
                    step={5}
                    value={[rotationAngle]}
                    onValueChange={(val) => {
                      invalidateOutput()
                      setRotationAngle(val[0])
                    }}
                  />
                </div>
              </div>

              {/* Quick Position Presets */}
              <div className="space-y-2 pt-2 border-t border-border/40">
                <Label className="text-xs font-bold">Quick Position Presets</Label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickPosition("diagonal")}
                    className="text-xs font-semibold"
                  >
                    45° Center Diagonal
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickPosition("center")}
                    className="text-xs font-semibold"
                  >
                    Center Horizontal
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickPosition("topLeft")}
                    className="text-xs font-semibold"
                  >
                    Top Left
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setQuickPosition("bottomRight")}
                    className="text-xs font-semibold"
                  >
                    Bottom Right
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {!outputUrl ? (
            <Button
              onClick={applyWatermark}
              disabled={isProcessing || !watermarkText}
              className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white hover:opacity-95 transition-opacity"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Stamping Watermark to PDF...
                </>
              ) : (
                <>
                  <Stamp className="mr-2 h-5 w-5" />
                  Apply Watermark ({pageMode === "all" ? "All Pages" : pageMode === "first" ? "First Page Only" : pageMode === "last" ? "Last Page Only" : "Custom Pages"})
                </>
              )}
            </Button>
          ) : (
            <Card className="border-emerald-500/40 bg-emerald-500/5 p-6 text-center space-y-4 animate-fade-in-up">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8 animate-success-pop" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">Watermark Applied Successfully!</h4>
                <p className="text-xs text-primary font-bold mt-1">
                  Stamped on: {pageMode === "all" ? `All ${totalPagesCount} Pages` : pageMode === "first" ? "First Page Only" : pageMode === "last" ? "Last Page Only" : "Custom Pages"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">Output Size: {formatFileSize(outputSize)}</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                  <Download className="h-5 w-5" />
                  Download Watermarked PDF
                </Button>
                <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6 font-semibold gap-1.5">
                  <Edit3 className="h-4 w-4 text-primary" />
                  Modify Settings or Position
                </Button>
                <Button variant="ghost" onClick={reset} className="w-full sm:w-auto h-11 px-4 font-semibold text-xs text-muted-foreground">
                  Upload Different PDF
                </Button>
              </div>
            </Card>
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