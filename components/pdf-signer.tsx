"use client"

import { useCallback, useRef, useState, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument } from "pdf-lib"
import {
  Upload,
  Download,
  FileText,
  PenTool,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
  Palette,
  ImageIcon,
  Type,
  Maximize2,
  Move,
  Minus,
  Plus,
  Check,
  Edit3,
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Sliders,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/file-utils"

type SigMode = "draw" | "type" | "upload"
type SigPosition = "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-left" | "center"
type PageSelection = "selected" | "first" | "last" | "all"

const colorPresets = [
  { color: "#000000", label: "Black" },
  { color: "#0a4abf", label: "Royal Blue" },
  { color: "#b91c1c", label: "Dark Red" },
  { color: "#047857", label: "Emerald" },
  { color: "#6d28d9", label: "Purple" },
  { color: "#1e293b", label: "Navy" },
]

function dataURLtoUint8Array(dataurl: string): Uint8Array {
  const arr = dataurl.split(",")
  const bstr = atob(arr[1])
  let n = bstr.length
  const u8arr = new Uint8Array(n)
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n)
  }
  return u8arr
}

// Crop transparent padding around drawn/typed signature canvas so signature isn't tiny or misaligned
function cropCanvasTransparentPadding(sourceCanvas: HTMLCanvasElement): string {
  const ctx = sourceCanvas.getContext("2d")
  if (!ctx) return sourceCanvas.toDataURL("image/png")

  const width = sourceCanvas.width
  const height = sourceCanvas.height
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  let minX = width
  let minY = height
  let maxX = 0
  let maxY = 0
  let foundPixel = false

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3]
      if (alpha > 10) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
        foundPixel = true
      }
    }
  }

  if (!foundPixel) return sourceCanvas.toDataURL("image/png")

  const padding = 12
  const cropX = Math.max(0, minX - padding)
  const cropY = Math.max(0, minY - padding)
  const cropW = Math.min(width - cropX, maxX - minX + padding * 2)
  const cropH = Math.min(height - cropY, maxY - minY + padding * 2)

  const croppedCanvas = document.createElement("canvas")
  croppedCanvas.width = cropW
  croppedCanvas.height = cropH
  const croppedCtx = croppedCanvas.getContext("2d")
  if (croppedCtx) {
    croppedCtx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)
    return croppedCanvas.toDataURL("image/png")
  }

  return sourceCanvas.toDataURL("image/png")
}

export function PdfSigner() {
  const [file, setFile] = useState<File | null>(null)
  const [sigMode, setSigMode] = useState<SigMode>("draw")

  // Draw Mode State & Synchronous Refs
  const isDrawingRef = useRef(false)
  const hasSignatureRef = useRef(false)
  const [hasSignature, setHasSignature] = useState(false)
  const [inkColor, setInkColor] = useState<string>("#000000")
  const [customColor, setCustomColor] = useState<string>("#000000")

  // Type Mode State
  const [typedName, setTypedName] = useState<string>("")

  // Upload Mode State
  const [uploadedSigUrl, setUploadedSigUrl] = useState<string | null>(null)

  // Interactive Drag & Manual Positioning State (xPercent: 0..100, yPercent: 0..100)
  const [sigPos, setSigPos] = useState<{ xPercent: number; yPercent: number }>({ xPercent: 60, yPercent: 70 })
  const [sigScalePercent, setSigScalePercent] = useState<number>(35) // 15% to 80% width
  const [targetPages, setTargetPages] = useState<PageSelection>("selected")
  const [isDraggingSig, setIsDraggingSig] = useState<boolean>(false)

  // Multi-Page Preview State
  const [previewPageNum, setPreviewPageNum] = useState<number>(1)

  // Drag Offset Ref to avoid snapping on drag start
  const dragOffsetRef = useRef<{ xPercent: number; yPercent: number }>({ xPercent: 0, yPercent: 0 })
  const inkColorRef = useRef<string>("#000000")

  // Canvas & Container Refs
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const previewContainerRef = useRef<HTMLDivElement | null>(null)

  // PDF Preview State
  const [pdfPreviewDataUrl, setPdfPreviewDataUrl] = useState<string | null>(null)
  const [pdfPageCount, setPdfPageCount] = useState<number>(1)
  const [activeSigDataUrl, setActiveSigDataUrl] = useState<string | null>(null)

  // Processing State
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)
  const [isSigDone, setIsSigDone] = useState<boolean>(false)

  // Keep inkColorRef synced
  useEffect(() => {
    inkColorRef.current = inkColor
  }, [inkColor])

  // Clear previous outputUrl when user changes settings
  const invalidateOutput = useCallback(() => {
    if (outputUrl) {
      setOutputUrl(null)
    }
  }, [outputUrl])

  // Update active signature image data URL for Type and Upload modes
  useEffect(() => {
    if (sigMode === "type" && typedName.trim()) {
      const canvas = document.createElement("canvas")
      canvas.width = 700
      canvas.height = 220
      const ctx = canvas.getContext("2d")
      if (ctx) {
        ctx.font = "italic bold 68px 'Brush Script MT', 'Dancing Script', cursive, sans-serif"
        ctx.fillStyle = inkColor
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(typedName, 350, 110)
        setActiveSigDataUrl(cropCanvasTransparentPadding(canvas))
      }
    } else if (sigMode === "upload" && uploadedSigUrl) {
      setActiveSigDataUrl(uploadedSigUrl)
    } else if (sigMode === "draw" && !hasSignatureRef.current) {
      setActiveSigDataUrl(null)
    }
  }, [sigMode, typedName, uploadedSigUrl, inkColor])

  // Clear Draw Canvas
  const clearCanvas = useCallback(() => {
    const canvas = drawCanvasRef.current
    if (canvas) {
      const ctx = canvas.getContext("2d")
      ctx?.clearRect(0, 0, canvas.width, canvas.height)
    }
    hasSignatureRef.current = false
    isDrawingRef.current = false
    setHasSignature(false)
    setActiveSigDataUrl(null)
    setIsSigDone(false)
    invalidateOutput()
  }, [invalidateOutput])

  // Unified Pointer Event Handlers for Signature Drawing
  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const canvas = drawCanvasRef.current
    if (!canvas) return

    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {}

    isDrawingRef.current = true
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const { x, y } = getPointerCoords(e)
    ctx.lineWidth = 4.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.strokeStyle = inkColorRef.current

    ctx.beginPath()
    ctx.moveTo(x, y)
    invalidateOutput()
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    e.preventDefault()
    const canvas = drawCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const { x, y } = getPointerCoords(e)

    ctx.lineWidth = 4.5
    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.strokeStyle = inkColorRef.current

    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x, y)

    hasSignatureRef.current = true
    setHasSignature(true)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    e.preventDefault()

    const canvas = drawCanvasRef.current
    if (canvas) {
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {}

      const ctx = canvas.getContext("2d")
      ctx?.beginPath()

      if (hasSignatureRef.current) {
        const croppedDataUrl = cropCanvasTransparentPadding(canvas)
        setActiveSigDataUrl(croppedDataUrl)
        setIsSigDone(true)
      }
    }
  }

  // Render PDF Preview Page (Background Canvas for Selected Page)
  useEffect(() => {
    if (!file) return

    let isSubscribed = true

    const renderPdfBackground = async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs")
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"

        const arrayBuffer = await file.arrayBuffer()
        const loadingTask = pdfjs.getDocument({ data: arrayBuffer })
        const pdf = await loadingTask.promise

        if (!isSubscribed) return
        setPdfPageCount(pdf.numPages)

        const pageToRender = Math.min(Math.max(1, previewPageNum), pdf.numPages)
        const page = await pdf.getPage(pageToRender)
        const viewport = page.getViewport({ scale: 1.5 })

        const canvas = document.createElement("canvas")
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext("2d")

        if (ctx) {
          await page.render({ canvasContext: ctx, viewport } as any).promise
          if (isSubscribed) {
            setPdfPreviewDataUrl(canvas.toDataURL("image/png"))
          }
        }
      } catch (err) {
        console.error("PDF Preview Error:", err)
      }
    }

    renderPdfBackground()

    return () => {
      isSubscribed = false
    }
  }, [file, previewPageNum])

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)
    setPreviewPageNum(1)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    setFile(acceptedFiles[0])
  }, [])

  // Handle Preset Position Buttons
  const applyPresetPosition = (pos: SigPosition) => {
    invalidateOutput()
    if (pos === "bottom-right") setSigPos({ xPercent: 60, yPercent: 72 })
    else if (pos === "bottom-left") setSigPos({ xPercent: 5, yPercent: 72 })
    else if (pos === "bottom-center") setSigPos({ xPercent: 32, yPercent: 72 })
    else if (pos === "top-right") setSigPos({ xPercent: 60, yPercent: 5 })
    else if (pos === "top-left") setSigPos({ xPercent: 5, yPercent: 5 })
    else if (pos === "center") setSigPos({ xPercent: 32, yPercent: 40 })
  }

  // Fine Nudge Actions
  const nudgePosition = (deltaX: number, deltaY: number) => {
    invalidateOutput()
    setSigPos((prev) => ({
      xPercent: Math.max(0, Math.min(100 - sigScalePercent, Math.round((prev.xPercent + deltaX) * 10) / 10)),
      yPercent: Math.max(0, Math.min(92, Math.round((prev.yPercent + deltaY) * 10) / 10)),
    }))
  }

  // Handle Target Page selection change
  const handleTargetPageChange = (newTarget: PageSelection) => {
    setTargetPages(newTarget)
    invalidateOutput()
  }

  // Smooth Dragging Handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    if (!previewContainerRef.current) return

    invalidateOutput()

    const containerRect = previewContainerRef.current.getBoundingClientRect()
    let clientX = 0
    let clientY = 0

    if ("touches" in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else if ("clientX" in e) {
      clientX = (e as React.MouseEvent).clientX
      clientY = (e as React.MouseEvent).clientY
    }

    const cursorXPercent = ((clientX - containerRect.left) / containerRect.width) * 100
    const cursorYPercent = ((clientY - containerRect.top) / containerRect.height) * 100

    dragOffsetRef.current = {
      xPercent: cursorXPercent - sigPos.xPercent,
      yPercent: cursorYPercent - sigPos.yPercent,
    }

    setIsDraggingSig(true)
  }

  const handleDragMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDraggingSig || !previewContainerRef.current) return

      const containerRect = previewContainerRef.current.getBoundingClientRect()
      let clientX = 0
      let clientY = 0

      if ("touches" in e && e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else if ("clientX" in e) {
        clientX = (e as MouseEvent).clientX
        clientY = (e as MouseEvent).clientY
      }

      const cursorXPercent = ((clientX - containerRect.left) / containerRect.width) * 100
      const cursorYPercent = ((clientY - containerRect.top) / containerRect.height) * 100

      let newX = cursorXPercent - dragOffsetRef.current.xPercent
      let newY = cursorYPercent - dragOffsetRef.current.yPercent

      newX = Math.max(0, Math.min(newX, 100 - sigScalePercent))
      newY = Math.max(0, Math.min(newY, 92))

      setSigPos({
        xPercent: Math.round(newX * 10) / 10,
        yPercent: Math.round(newY * 10) / 10,
      })
    },
    [isDraggingSig, sigScalePercent]
  )

  const handleDragEnd = useCallback(() => {
    setIsDraggingSig(false)
  }, [])

  useEffect(() => {
    if (isDraggingSig) {
      window.addEventListener("mousemove", handleDragMove)
      window.addEventListener("mouseup", handleDragEnd)
      window.addEventListener("touchmove", handleDragMove, { passive: false })
      window.addEventListener("touchend", handleDragEnd)
    }
    return () => {
      window.removeEventListener("mousemove", handleDragMove)
      window.removeEventListener("mouseup", handleDragEnd)
      window.removeEventListener("touchmove", handleDragMove)
      window.removeEventListener("touchend", handleDragEnd)
    }
  }, [isDraggingSig, handleDragMove, handleDragEnd])

  // Handle Custom Color Input Change
  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newColor = e.target.value
    setCustomColor(newColor)
    setInkColor(newColor)
    invalidateOutput()
  }

  // Handle Upload Signature File
  const handleUploadedSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      const sigFile = files[0]
      const url = URL.createObjectURL(sigFile)
      setUploadedSigUrl(url)
      setIsSigDone(true)
      invalidateOutput()
    }
  }

  // Done Button Action
  const handleDoneSignature = () => {
    if (sigMode === "draw" && drawCanvasRef.current && hasSignatureRef.current) {
      const croppedDataUrl = cropCanvasTransparentPadding(drawCanvasRef.current)
      setActiveSigDataUrl(croppedDataUrl)
      setIsSigDone(true)
    } else if (sigMode === "type" && typedName.trim()) {
      setIsSigDone(true)
    } else if (sigMode === "upload" && uploadedSigUrl) {
      setIsSigDone(true)
    } else {
      setError("Please draw, type, or upload a signature first.")
    }
    invalidateOutput()
  }

  // Main PDF Signer Engine with Page Rotation Normalization & Precise Point Mapping
  const signPdf = async () => {
    if (!file) return

    if (!activeSigDataUrl) {
      setError("Signature is empty. Please draw, type or upload your signature first.")
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      let sigBytes: Uint8Array
      if (activeSigDataUrl.startsWith("data:")) {
        sigBytes = dataURLtoUint8Array(activeSigDataUrl)
      } else {
        const resp = await fetch(activeSigDataUrl)
        sigBytes = new Uint8Array(await resp.arrayBuffer())
      }

      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
      const pages = pdfDoc.getPages()

      if (pages.length === 0) {
        throw new Error("PDF file contains no pages.")
      }

      let sigImage
      try {
        sigImage = await pdfDoc.embedPng(sigBytes)
      } catch {
        sigImage = await pdfDoc.embedJpg(sigBytes)
      }

      let pagesToSign = [pages[Math.min(previewPageNum - 1, pages.length - 1)]]
      if (targetPages === "first") {
        pagesToSign = [pages[0]]
      } else if (targetPages === "last") {
        pagesToSign = [pages[pages.length - 1]]
      } else if (targetPages === "all") {
        pagesToSign = pages
      }

      // Precise Coordinate Mapping with Page Rotation Angle Normalization
      pagesToSign.forEach((page) => {
        const rotationAngle = (page.getRotation().angle + 360) % 360
        const origW = page.getWidth()
        const origH = page.getHeight()

        let effW = origW
        let effH = origH
        if (rotationAngle === 90 || rotationAngle === 270) {
          effW = origH
          effH = origW
        }

        const sigWidth = effW * (sigScalePercent / 100)
        const sigHeight = (sigImage.height / (sigImage.width || 1)) * sigWidth

        const normX = sigPos.xPercent / 100
        const normY = sigPos.yPercent / 100

        let x = 0
        let y = 0

        if (rotationAngle === 0) {
          x = normX * origW
          y = origH - normY * origH - sigHeight
        } else if (rotationAngle === 90) {
          x = normY * origW
          y = normX * origH
        } else if (rotationAngle === 180) {
          x = origW - normX * origW - sigWidth
          y = normY * origH
        } else if (rotationAngle === 270) {
          x = origW - normY * origW - sigWidth
          y = origH - normX * origH - sigHeight
        }

        page.drawImage(sigImage, {
          x: Math.max(0, Math.min(x, origW - sigWidth)),
          y: Math.max(0, Math.min(y, origH - sigHeight)),
          width: sigWidth,
          height: sigHeight,
        })
      })

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const targetLabel = targetPages === "all" ? "all_pages" : targetPages === "last" ? "last_page" : targetPages === "first" ? "page1" : `page_${previewPageNum}`
      const name = `${baseName}_signed_${targetLabel}.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err: unknown) {
      console.error(err)
      setError("Failed to sign PDF. Please check if the PDF file is valid and unencrypted.")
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
    setUploadedSigUrl(null)
    setTypedName("")
    setActiveSigDataUrl(null)
    setIsSigDone(false)
    setSigPos({ xPercent: 60, yPercent: 70 })
    setSigScalePercent(35)
    setPreviewPageNum(1)
    clearCanvas()
  }

  const resetSignatureOnly = () => {
    setUploadedSigUrl(null)
    setTypedName("")
    setActiveSigDataUrl(null)
    setIsSigDone(false)
    clearCanvas()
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
              ? "dark-glass-panel border-purple-500 bg-purple-500/5 scale-[1.02]"
              : "dark-glass-panel border-border hover:border-purple-500/50 hover:bg-muted/50"
          }`}
        >
          <CardContent className="p-0">
            <div
              {...getRootProps()}
              className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
            >
              <input {...getInputProps()} />
              <div
                className={`mb-4 rounded-full p-4 transition-all duration-300 ${
                  isDragActive ? "bg-purple-500/20 text-purple-600" : "bg-muted text-purple-600 dark:text-purple-400"
                }`}
              >
                <PenTool className="h-10 w-10" />
              </div>
              <p className="text-xl font-bold">
                {isDragActive ? "Drop PDF file here" : "Select PDF Document to Sign Online"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                Draw, type or upload your signature &amp; drag-and-drop onto any PDF page
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* File Header */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground font-medium mt-0.5">
                    {formatFileSize(file.size)} • {pdfPageCount} {pdfPageCount === 1 ? "page" : "pages"}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={resetAll} className="text-xs font-semibold shrink-0">
                Change File
              </Button>
            </CardContent>
          </Card>

          {/* Signature Creation Box */}
          <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-4">
            {/* Mode Switcher Tabs & Color Picker Section */}
            <div className="space-y-3 border-b border-border/60 pb-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {/* Tabs */}
                <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSigMode("draw")
                      invalidateOutput()
                    }}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      sigMode === "draw"
                        ? "bg-purple-500 text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>Draw</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSigMode("type")
                      invalidateOutput()
                    }}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      sigMode === "type"
                        ? "bg-purple-500 text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    <span>Type Name</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSigMode("upload")
                      invalidateOutput()
                    }}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      sigMode === "upload"
                        ? "bg-purple-500 text-white shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Upload Image</span>
                  </button>
                </div>

                {/* Ink Colors */}
                <div className="flex items-center gap-2 pt-1 sm:pt-0">
                  <span className="text-xs font-bold text-muted-foreground">Ink:</span>
                  <div className="flex items-center gap-1.5">
                    {colorPresets.map((ink) => (
                      <button
                        key={ink.color}
                        type="button"
                        onClick={() => {
                          setInkColor(ink.color)
                          setCustomColor(ink.color)
                          invalidateOutput()
                        }}
                        style={{ backgroundColor: ink.color }}
                        title={ink.label}
                        className={`h-5 w-5 rounded-full transition-transform ${
                          inkColor === ink.color ? "scale-125 ring-2 ring-purple-500 ring-offset-2" : "hover:scale-110"
                        }`}
                      />
                    ))}

                    <div className="relative flex items-center justify-center h-6 w-6 rounded-full border border-border/70 overflow-hidden cursor-pointer shadow-xs hover:scale-110 transition-transform">
                      <input
                        type="color"
                        value={customColor}
                        onChange={handleCustomColorChange}
                        title="Select Custom Ink Color"
                        className="absolute inset-0 opacity-0 cursor-pointer h-full w-full"
                      />
                      <Palette className="h-3.5 w-3.5 text-foreground pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Mode Content */}
            {sigMode === "draw" && (
              <div className="relative rounded-xl border-2 border-dashed border-purple-500/40 bg-white dark:bg-white/95 overflow-hidden shadow-inner touch-none">
                <canvas
                  ref={drawCanvasRef}
                  width={600}
                  height={200}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  style={{ touchAction: "none" }}
                  className="w-full h-44 cursor-crosshair touch-none select-none block"
                />
                {!hasSignature && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-bold text-gray-400 select-none gap-1.5">
                    <PenTool className="h-4 w-4 text-purple-500/70" />
                    <span>Draw signature here using finger or mouse</span>
                  </div>
                )}
              </div>
            )}

            {sigMode === "type" && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={typedName}
                  onChange={(e) => {
                    setTypedName(e.target.value)
                    invalidateOutput()
                  }}
                  placeholder="Type your full name (e.g. Mukesh Singh)..."
                  className="w-full h-11 px-4 rounded-xl border border-border/70 bg-background text-sm font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                {typedName && (
                  <div className="p-4 rounded-xl border border-purple-500/30 bg-white dark:bg-white/95 text-center shadow-inner overflow-hidden">
                    <span style={{ color: inkColor }} className="text-3xl font-bold italic tracking-wide font-serif inline-block">
                      {typedName}
                    </span>
                  </div>
                )}
              </div>
            )}

            {sigMode === "upload" && (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center min-h-[110px] rounded-xl border-2 border-dashed border-purple-500/40 bg-muted/30 cursor-pointer hover:bg-muted/50 transition-colors p-4">
                  <Upload className="h-7 w-7 text-purple-600 mb-1.5" />
                  <span className="text-xs font-bold text-foreground">Click to upload signature image</span>
                  <span className="text-[10px] text-muted-foreground">Supports PNG (Transparent) or JPG</span>
                  <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleUploadedSignature} className="hidden" />
                </label>
                {uploadedSigUrl && (
                  <div className="flex items-center justify-center p-2 rounded-xl border border-border bg-white dark:bg-white/95">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={uploadedSigUrl} alt="Uploaded Signature" className="max-h-16 object-contain" />
                  </div>
                )}
              </div>
            )}

            {/* Done Button & Reset Signature Actions */}
            <div className="flex items-center justify-between pt-2 gap-2 border-t border-border/50 flex-wrap sm:flex-nowrap">
              <Button
                variant="outline"
                size="sm"
                onClick={resetSignatureOnly}
                className="text-xs font-semibold gap-1.5 text-muted-foreground hover:text-destructive w-full sm:w-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Signature
              </Button>

              <Button
                onClick={handleDoneSignature}
                disabled={sigMode === "draw" ? !hasSignature : sigMode === "type" ? !typedName.trim() : !uploadedSigUrl}
                size="sm"
                className={`text-xs font-bold gap-1.5 px-5 transition-all w-full sm:w-auto ${
                  isSigDone
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-purple-600 hover:bg-purple-700 text-white"
                }`}
              >
                <Check className="h-4 w-4" />
                {isSigDone ? "Signature Ready" : "Done (Confirm Signature)"}
              </Button>
            </div>
          </Card>

          {/* Interactive Drag & Drop PDF Preview Canvas Container */}
          {pdfPreviewDataUrl && (
            <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-4">
              {/* Multi-Page Navigation Bar */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-border/50">
                <div className="flex items-center gap-2">
                  <Move className="h-4 w-4 text-purple-600 dark:text-purple-400 animate-pulse shrink-0" />
                  <span className="text-xs font-extrabold text-foreground">
                    Interactive PDF Page Preview &amp; Drag Position
                  </span>
                </div>

                {/* Page Selector Pills */}
                {pdfPageCount > 1 && (
                  <div className="flex items-center gap-1.5 bg-muted/60 p-1 rounded-xl">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-lg"
                      disabled={previewPageNum <= 1}
                      onClick={() => setPreviewPageNum((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                    <span className="text-xs font-extrabold text-foreground px-2">
                      Page {previewPageNum} of {pdfPageCount}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 rounded-lg"
                      disabled={previewPageNum >= pdfPageCount}
                      onClick={() => setPreviewPageNum((p) => Math.min(pdfPageCount, p + 1))}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Main PDF Interactive Preview Container */}
              <div className="flex items-center justify-center p-2 bg-gray-300 dark:bg-gray-900 rounded-xl overflow-hidden shadow-md min-h-[300px]">
                <div
                  ref={previewContainerRef}
                  className="relative inline-block max-w-full overflow-hidden select-none touch-none rounded-lg shadow-sm"
                >
                  {/* PDF Page Canvas Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pdfPreviewDataUrl}
                    alt={`PDF Page ${previewPageNum} Preview`}
                    className="w-full h-auto max-h-[580px] object-contain pointer-events-none block"
                  />

                  {/* Draggable & Resizable Signature Overlay Box */}
                  {activeSigDataUrl && (
                    <div
                      onMouseDown={handleDragStart}
                      onTouchStart={handleDragStart}
                      style={{
                        left: `${sigPos.xPercent}%`,
                        top: `${sigPos.yPercent}%`,
                        width: `${sigScalePercent}%`,
                        touchAction: "none",
                      }}
                      className={`absolute cursor-grab active:cursor-grabbing p-1 rounded-lg border-2 border-purple-500 bg-purple-500/20 backdrop-blur-xs transition-shadow ${
                        isDraggingSig ? "ring-4 ring-purple-500/40 shadow-2xl scale-[1.02]" : "shadow-lg hover:border-purple-400"
                      }`}
                    >
                      <div className="relative group">
                        <div className="absolute -top-5 left-0 right-0 text-center bg-purple-600 text-white text-[9px] font-black py-0.5 rounded-t tracking-wider uppercase opacity-90 flex items-center justify-center gap-1 pointer-events-none">
                          <Move className="h-2.5 w-2.5" />
                          <span>Drag Me</span>
                        </div>

                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeSigDataUrl}
                          alt="Signature Overlay"
                          className="w-full h-auto object-contain pointer-events-none drop-shadow-md"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Precise Position Controls: Sliders, Nudge Arrows & Presets */}
              <div className="space-y-4 pt-2 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-purple-600" />
                    <span className="text-xs font-extrabold text-foreground">Manual Fine-Tune Position &amp; Size</span>
                  </div>
                  <span className="text-xs font-mono font-black text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2.5 py-0.5 rounded-full">
                    X: {sigPos.xPercent}% | Y: {sigPos.yPercent}% | W: {sigScalePercent}%
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Size Resizer Slider */}
                  <div className="space-y-2 bg-muted/40 p-3 rounded-xl border border-border/50">
                    <div className="flex items-center justify-between text-xs font-bold text-foreground">
                      <span className="flex items-center gap-1.5">
                        <Maximize2 className="h-3.5 w-3.5 text-purple-600" />
                        Signature Size:
                      </span>
                      <span className="text-purple-600 font-extrabold">{sigScalePercent}%</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 rounded-lg shrink-0"
                        onClick={() => {
                          setSigScalePercent((prev) => Math.max(15, prev - 5))
                          invalidateOutput()
                        }}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <input
                        type="range"
                        min="15"
                        max="80"
                        step="1"
                        value={sigScalePercent}
                        onChange={(e) => {
                          setSigScalePercent(parseInt(e.target.value))
                          invalidateOutput()
                        }}
                        className="w-full h-2 bg-purple-500/20 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 rounded-lg shrink-0"
                        onClick={() => {
                          setSigScalePercent((prev) => Math.min(80, prev + 5))
                          invalidateOutput()
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Manual X & Y Sliders */}
                  <div className="space-y-2 bg-muted/40 p-3 rounded-xl border border-border/50">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>Horizontal (X Pos):</span>
                        <span className="text-purple-600">{sigPos.xPercent}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max={100 - sigScalePercent}
                        step="0.5"
                        value={sigPos.xPercent}
                        onChange={(e) => {
                          setSigPos((prev) => ({ ...prev, xPercent: parseFloat(e.target.value) }))
                          invalidateOutput()
                        }}
                        className="w-full h-1.5 bg-purple-500/20 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>Vertical (Y Pos):</span>
                        <span className="text-purple-600">{sigPos.yPercent}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="92"
                        step="0.5"
                        value={sigPos.yPercent}
                        onChange={(e) => {
                          setSigPos((prev) => ({ ...prev, yPercent: parseFloat(e.target.value) }))
                          invalidateOutput()
                        }}
                        className="w-full h-1.5 bg-purple-500/20 rounded-lg appearance-none cursor-pointer accent-purple-600"
                      />
                    </div>
                  </div>

                  {/* Arrow Fine Nudge Controls & Target Pages */}
                  <div className="space-y-2 bg-muted/40 p-3 rounded-xl border border-border/50 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-1">
                      <label className="text-xs font-bold text-foreground">Target Pages:</label>
                      <select
                        value={targetPages}
                        onChange={(e) => handleTargetPageChange(e.target.value as PageSelection)}
                        className="h-7 px-2 rounded-lg border-2 border-purple-500/40 text-xs font-bold bg-background text-foreground focus:ring-2 focus:ring-purple-500 cursor-pointer"
                      >
                        <option value="selected">Page {previewPageNum}</option>
                        <option value="first">First Page</option>
                        <option value="last">Last Page</option>
                        <option value="all">All Pages ({pdfPageCount})</option>
                      </select>
                    </div>

                    {/* Arrow Nudge Pad */}
                    <div className="flex items-center justify-center gap-1.5 pt-1">
                      <span className="text-[10px] font-bold text-muted-foreground">Nudge:</span>
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => nudgePosition(-1, 0)} title="Move Left 1%">
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => nudgePosition(0, -1)} title="Move Up 1%">
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => nudgePosition(0, 1)} title="Move Down 1%">
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => nudgePosition(1, 0)} title="Move Right 1%">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Quick Placement Presets */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 pt-1">
                  {[
                    { id: "top-left", label: "Top Left" },
                    { id: "center", label: "Center" },
                    { id: "top-right", label: "Top Right" },
                    { id: "bottom-left", label: "Btm Left" },
                    { id: "bottom-center", label: "Btm Center" },
                    { id: "bottom-right", label: "Btm Right" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPresetPosition(p.id as SigPosition)}
                      className="text-[10px] py-1.5 px-1 rounded-lg border font-bold border-border/60 bg-background text-muted-foreground hover:text-purple-600 hover:border-purple-500/50 transition-colors truncate text-center"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {!outputUrl ? (
            <Button
              onClick={signPdf}
              disabled={isProcessing || !activeSigDataUrl}
              className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:opacity-95 transition-opacity"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Stamping Signature onto PDF...
                </>
              ) : (
                <>
                  <PenTool className="mr-2 h-5 w-5" />
                  Sign PDF ({targetPages === "all" ? `All ${pdfPageCount} Pages` : targetPages === "last" ? "Last Page" : targetPages === "first" ? "First Page" : `Page ${previewPageNum}`}) &amp; Download
                </>
              )}
            </Button>
          ) : (
            <Card className="border-emerald-500/40 bg-emerald-500/5 p-6 text-center space-y-4 animate-fade-in-up">
              <div className="inline-flex p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8 animate-success-pop" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">PDF Signed Successfully!</h4>
                <p className="text-xs text-purple-600 dark:text-purple-400 font-extrabold mt-1">
                  Stamped on: {targetPages === "all" ? `All ${pdfPageCount} Pages` : targetPages === "last" ? "Last Page Only" : targetPages === "first" ? "First Page Only" : `Page ${previewPageNum} Only`}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 font-medium">Output Size: {formatFileSize(outputSize)}</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                  <Download className="h-5 w-5" />
                  Download Signed PDF
                </Button>
                <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6 font-semibold gap-1.5">
                  <Edit3 className="h-4 w-4 text-purple-600" />
                  Modify Pages or Position
                </Button>
                <Button variant="ghost" onClick={resetAll} className="w-full sm:w-auto h-11 px-4 font-semibold text-xs text-muted-foreground">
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