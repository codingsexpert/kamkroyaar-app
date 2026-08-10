"use client"

import { useCallback, useState, useRef, useEffect } from "react"
import { useDropzone } from "react-dropzone"
import {
  Upload,
  X,
  Crop,
  Download,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  AlertCircle,
  Palette,
  Sparkles,
  Move,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Focus,
  Wand2,
  Eraser,
  RefreshCcw,
  Paintbrush,
  Undo2,
  Plus,
  Minus,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { formatFileSize } from "@/lib/file-utils"

interface PhotoPreset {
  id: string
  label: string
  widthPx: number
  heightPx: number
  description: string
  defaultKb: number
  icon: string
}

const photoPresets: PhotoPreset[] = [
  {
    id: "passport-in",
    label: "Indian Passport Photo",
    widthPx: 413,
    heightPx: 531,
    description: "3.5 cm x 4.5 cm (300 DPI)",
    defaultKb: 50,
    icon: "🛂",
  },
  {
    id: "ssc-photo",
    label: "SSC Exam Photo",
    widthPx: 200,
    heightPx: 230,
    description: "3.5 cm x 4.5 cm (Range: 20-50 KB)",
    defaultKb: 35,
    icon: "📸",
  },
  {
    id: "ssc-sign",
    label: "SSC Exam Signature",
    widthPx: 280,
    heightPx: 120,
    description: "4.0 cm x 2.0 cm (Range: 10-20 KB)",
    defaultKb: 15,
    icon: "✍️",
  },
  {
    id: "upsc-photo",
    label: "UPSC Photo",
    widthPx: 350,
    heightPx: 450,
    description: "3.5 cm x 4.5 cm (Range: 20-300 KB)",
    defaultKb: 50,
    icon: "📜",
  },
  {
    id: "upsc-sign",
    label: "UPSC Signature",
    widthPx: 350,
    heightPx: 150,
    description: "3.5 cm x 1.5 cm (Range: 20-300 KB)",
    defaultKb: 25,
    icon: "🖊️",
  },
  {
    id: "ibps-photo",
    label: "IBPS / Bank Photo",
    widthPx: 200,
    heightPx: 230,
    description: "4.5 cm x 3.5 cm (Range: 20-50 KB)",
    defaultKb: 35,
    icon: "🏦",
  },
  {
    id: "ibps-sign",
    label: "IBPS / Bank Signature",
    widthPx: 280,
    heightPx: 120,
    description: "140px x 60px (Range: 10-20 KB)",
    defaultKb: 15,
    icon: "📝",
  },
]

type ToolMode = "pan" | "eraser" | "brush"

interface PassportPhotoCropperProps {
  defaultPresetId?: string
}

export function PassportPhotoCropper({ defaultPresetId = "passport-in" }: PassportPhotoCropperProps) {
  const initialPreset = photoPresets.find((p) => p.id === defaultPresetId) || photoPresets[0]
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageSrc, setImageSrc] = useState<string | null>(null)
  const [selectedPreset, setSelectedPreset] = useState<PhotoPreset>(initialPreset)
  const [zoom, setZoom] = useState<number>(1)
  const [rotation, setRotation] = useState<number>(0)

  // Tool Modes: "pan" (move/zoom), "eraser" (restore original photo underneath), "brush" (manual color paint)
  const [activeTool, setActiveTool] = useState<ToolMode>("pan")
  const [brushSize, setBrushSize] = useState<number>(20)
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null)

  // Background Fill States
  const [bgColor, setBgColor] = useState<string>("original")
  const [customBgColor, setCustomBgColor] = useState<string>("#D6E4FF")
  const [replaceOpaqueBg, setReplaceOpaqueBg] = useState<boolean>(true)
  const [bgTolerance, setBgTolerance] = useState<number>(30)

  const [targetKb, setTargetKb] = useState<number>(initialPreset.defaultKb)
  const [targetKbInput, setTargetKbInput] = useState<string>(String(initialPreset.defaultKb))

  const [panPos, setPanPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const [croppedUrl, setCroppedUrl] = useState<string | null>(null)
  const [croppedSize, setCroppedSize] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const imageObjRef = useRef<HTMLImageElement | null>(null)
  const renderCropPreviewRef = useRef<() => void>(() => {})
  const tempPhotoCanvasRef = useRef<HTMLCanvasElement | null>(null)

  // Mask Canvases for Manual Eraser and Color Brush
  const eraserMaskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const brushMaskCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const panPosRef = useRef(panPos)
  const zoomRef = useRef(zoom)
  const isDraggingRef = useRef(false)
  const isToolDrawingRef = useRef(false)
  const dragScreenStartRef = useRef<{ clientX: number; clientY: number }>({ clientX: 0, clientY: 0 })
  const dragPanStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const touchStartDistRef = useRef<number | null>(null)
  const initialZoomRef = useRef<number>(1)

  useEffect(() => {
    panPosRef.current = panPos
  }, [panPos])

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  // Initialize Mask Canvases when preset changes or file loads
  const resetMaskCanvases = useCallback(() => {
    // 1. Eraser Mask (Transparent = No Eraser, Opaque = Erased spot to restore photo)
    const eMask = document.createElement("canvas")
    eMask.width = selectedPreset.widthPx
    eMask.height = selectedPreset.heightPx
    eraserMaskCanvasRef.current = eMask

    // 2. Brush Mask (Transparent = No Brush, Colored = Painted BG)
    const bMask = document.createElement("canvas")
    bMask.width = selectedPreset.widthPx
    bMask.height = selectedPreset.heightPx
    brushMaskCanvasRef.current = bMask

    setCroppedUrl(null)
    if (renderCropPreviewRef.current) {
      renderCropPreviewRef.current()
    }
  }, [selectedPreset])

  useEffect(() => {
    resetMaskCanvases()
  }, [selectedPreset, resetMaskCanvases])

  // Restore Clean Original Photo Action
  const restoreOriginalPhoto = useCallback(() => {
    setBgColor("original")
    resetMaskCanvases()
    setCroppedUrl(null)
  }, [resetMaskCanvases])

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setCroppedUrl(null)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid JPEG or PNG image file.")
      return
    }

    const file = acceptedFiles[0]
    setImageFile(file)
    const url = URL.createObjectURL(file)
    setImageSrc(url)
    resetMaskCanvases()

    const img = new window.Image()
    img.onload = () => {
      imageObjRef.current = img
      const initialFitZoom = Math.max(
        selectedPreset.widthPx / img.naturalWidth,
        selectedPreset.heightPx / img.naturalHeight
      )
      setZoom(Number(initialFitZoom.toFixed(2)))
      setRotation(0)
      setPanPos({ x: 0, y: 0 })
    }
    img.src = url
  }, [selectedPreset, resetMaskCanvases])

  // Frame Boundary Clamping Math
  const clampPan = useCallback(
    (targetX: number, targetY: number, currentZoom: number) => {
      const img = imageObjRef.current
      if (!img) return { x: targetX, y: targetY }

      const scaledW = img.naturalWidth * currentZoom
      const scaledH = img.naturalHeight * currentZoom

      const maxPanX = Math.max(0, Math.abs(scaledW - selectedPreset.widthPx) / 2)
      const maxPanY = Math.max(0, Math.abs(scaledH - selectedPreset.heightPx) / 2)

      return {
        x: Math.max(-maxPanX, Math.min(maxPanX, targetX)),
        y: Math.max(-maxPanY, Math.min(maxPanY, targetY)),
      }
    },
    [selectedPreset]
  )

  // Multi-Pass Canvas Rendering: Original Photo, Auto BG Fill, Eraser Repair Mask, Brush Color Paint
  const renderCropPreview = useCallback(() => {
    const canvas = canvasRef.current
    const img = imageObjRef.current
    if (!canvas || !img) return

    const { widthPx, heightPx } = selectedPreset
    canvas.width = widthPx
    canvas.height = heightPx

    const ctx = canvas.getContext("2d", { willReadFrequently: true })
    if (!ctx) return

    ctx.clearRect(0, 0, widthPx, heightPx)

    // Target fill color
    let targetFillHex: string | null = null
    if (bgColor === "white") targetFillHex = "#FFFFFF"
    else if (bgColor === "blue") targetFillHex = "#D6E4FF"
    else if (bgColor === "red") targetFillHex = "#FF4D4D"
    else if (bgColor === "gray") targetFillHex = "#E5E7EB"
    else if (bgColor === "custom") targetFillHex = customBgColor

    // Pass 1: Solid BG Fill
    if (targetFillHex) {
      ctx.fillStyle = targetFillHex
      ctx.fillRect(0, 0, widthPx, heightPx)
    }

    // Reuse Offscreen Canvas for Original Photo Render to prevent memory leaks
    if (!tempPhotoCanvasRef.current) {
      tempPhotoCanvasRef.current = document.createElement("canvas")
    }
    const photoCanvas = tempPhotoCanvasRef.current
    photoCanvas.width = widthPx
    photoCanvas.height = heightPx
    const pCtx = photoCanvas.getContext("2d", { willReadFrequently: true })
    if (!pCtx) return

    pCtx.save()
    const centerX = widthPx / 2 + panPos.x
    const centerY = heightPx / 2 + panPos.y
    pCtx.translate(centerX, centerY)
    pCtx.rotate((rotation * Math.PI) / 180)
    pCtx.scale(zoom, zoom)
    pCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    pCtx.restore()

    // Pass 2: Auto BG Replacement
    if (targetFillHex && replaceOpaqueBg) {
      try {
        const imageData = pCtx.getImageData(0, 0, widthPx, heightPx)
        const data = imageData.data

        let targetR = 255
        let targetG = 255
        let targetB = 255
        const hexClean = targetFillHex.replace("#", "")
        if (hexClean.length === 6) {
          targetR = parseInt(hexClean.substring(0, 2), 16)
          targetG = parseInt(hexClean.substring(2, 4), 16)
          targetB = parseInt(hexClean.substring(4, 6), 16)
        }

        const sampleIndices = [
          0,
          (Math.floor(widthPx / 2) + 0 * widthPx) * 4,
          (widthPx - 1) * 4,
          (0 + Math.floor(heightPx / 4) * widthPx) * 4,
          (widthPx - 1 + Math.floor(heightPx / 4) * widthPx) * 4,
        ]

        const bgPalette = sampleIndices
          .filter((idx) => idx >= 0 && idx < data.length - 3)
          .map((idx) => ({
            r: data[idx],
            g: data[idx + 1],
            b: data[idx + 2],
          }))

        const tol = bgTolerance * 2.5

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]

          if (a === 0) continue

          let minDist = 9999
          for (let j = 0; j < bgPalette.length; j++) {
            const d = Math.hypot(r - bgPalette[j].r, g - bgPalette[j].g, b - bgPalette[j].b)
            if (d < minDist) minDist = d
          }

          if (minDist < tol) {
            data[i] = targetR
            data[i + 1] = targetG
            data[i + 2] = targetB
            data[i + 3] = 255
          }
        }

        pCtx.putImageData(imageData, 0, 0)
      } catch (e) {
        console.warn("Auto bg replacement skipped:", e)
      }
    }

    // Pass 3: Composite Eraser Mask (Restores Clean Original Photo Pixels Underneath Erased Area!)
    const eraserMask = eraserMaskCanvasRef.current
    if (eraserMask && targetFillHex) {
      const eCtx = eraserMask.getContext("2d")
      if (eCtx) {
        const eData = eCtx.getImageData(0, 0, widthPx, heightPx).data
        const processedData = pCtx.getImageData(0, 0, widthPx, heightPx)
        const pData = processedData.data

        // Fresh unedited original photo render for restoring
        const origCanvas = document.createElement("canvas")
        origCanvas.width = widthPx
        origCanvas.height = heightPx
        const oCtx = origCanvas.getContext("2d", { willReadFrequently: true })
        if (oCtx) {
          oCtx.save()
          oCtx.translate(centerX, centerY)
          oCtx.rotate((rotation * Math.PI) / 180)
          oCtx.scale(zoom, zoom)
          oCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
          oCtx.restore()

          const oData = oCtx.getImageData(0, 0, widthPx, heightPx).data

          for (let i = 0; i < pData.length; i += 4) {
            const eraserAlpha = eData[i + 3]
            if (eraserAlpha > 0) {
              // Restore original photo pixel values
              pData[i] = oData[i]
              pData[i + 1] = oData[i + 1]
              pData[i + 2] = oData[i + 2]
              pData[i + 3] = oData[i + 3]
            }
          }
          pCtx.putImageData(processedData, 0, 0)
        }
      }
    }

    // Draw Photo Canvas to Main Canvas
    ctx.drawImage(photoCanvas, 0, 0)

    // Pass 4: Composite Color Brush Mask (Paints Background Color where user brushed)
    const brushMask = brushMaskCanvasRef.current
    if (brushMask) {
      ctx.drawImage(brushMask, 0, 0)
    }
  }, [selectedPreset, zoom, rotation, panPos, bgColor, customBgColor, replaceOpaqueBg, bgTolerance])

  useEffect(() => {
    renderCropPreviewRef.current = renderCropPreview
  }, [renderCropPreview])

  useEffect(() => {
    if (imageSrc) {
      renderCropPreview()
    }
  }, [imageSrc, selectedPreset, zoom, rotation, panPos, bgColor, customBgColor, replaceOpaqueBg, bgTolerance, activeTool, renderCropPreview])

  // Pin-Point Precision Tool Draw bound directly to rendered canvas element bounds
  const applyToolAtPoint = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const canvasRect = canvas.getBoundingClientRect()
    const scaleX = selectedPreset.widthPx / Math.max(1, canvasRect.width)
    const scaleY = selectedPreset.heightPx / Math.max(1, canvasRect.height)

    // Exact 1:1 pixel coordinate matching relative to rendered canvas image
    const relX = (clientX - canvasRect.left) * scaleX
    const relY = (clientY - canvasRect.top) * scaleY

    if (activeTool === "eraser") {
      // 1. Mark pixel in Eraser Mask to restore original photo
      const eMask = eraserMaskCanvasRef.current
      if (eMask) {
        const ctx = eMask.getContext("2d")
        if (ctx) {
          ctx.fillStyle = "#FF0000"
          ctx.beginPath()
          ctx.arc(relX, relY, brushSize / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 2. Erase painted color strokes from Color Pencil Mask
      const bMask = brushMaskCanvasRef.current
      if (bMask) {
        const ctx = bMask.getContext("2d")
        if (ctx) {
          ctx.globalCompositeOperation = "destination-out"
          ctx.beginPath()
          ctx.arc(relX, relY, brushSize / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalCompositeOperation = "source-over"
        }
      }
    } else if (activeTool === "brush") {
      // Paint background color on Brush Mask
      const bMask = brushMaskCanvasRef.current
      if (bMask) {
        const ctx = bMask.getContext("2d")
        if (ctx) {
          let fillHex = "#FFFFFF"
          if (bgColor === "blue") fillHex = "#D6E4FF"
          else if (bgColor === "red") fillHex = "#FF4D4D"
          else if (bgColor === "gray") fillHex = "#E5E7EB"
          else if (bgColor === "custom") fillHex = customBgColor

          ctx.fillStyle = fillHex
          ctx.beginPath()
          ctx.arc(relX, relY, brushSize / 2, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    setCroppedUrl(null)
    if (renderCropPreviewRef.current) {
      renderCropPreviewRef.current()
    }
  }, [selectedPreset, activeTool, brushSize, bgColor, customBgColor])

  // Mouse Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (activeTool !== "pan") {
      isToolDrawingRef.current = true
      applyToolAtPoint(e.clientX, e.clientY)
      return
    }

    isDraggingRef.current = true
    dragScreenStartRef.current = { clientX: e.clientX, clientY: e.clientY }
    dragPanStartRef.current = { x: panPos.x, y: panPos.y }
    setIsDragging(true)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect()
      setCursorPos({
        x: e.clientX - containerRect.left,
        y: e.clientY - containerRect.top,
      })
    }

    if (activeTool !== "pan" && isToolDrawingRef.current) {
      applyToolAtPoint(e.clientX, e.clientY)
      return
    }

    if (!isDraggingRef.current) return

    let scaleRatio = 1
    if (containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect()
      scaleRatio = selectedPreset.widthPx / Math.max(1, containerRect.width)
    }

    const deltaScreenX = e.clientX - dragScreenStartRef.current.clientX
    const deltaScreenY = e.clientY - dragScreenStartRef.current.clientY

    const targetX = dragPanStartRef.current.x + deltaScreenX * scaleRatio
    const targetY = dragPanStartRef.current.y + deltaScreenY * scaleRatio

    const clamped = clampPan(targetX, targetY, zoom)
    setPanPos(clamped)
    setCroppedUrl(null)
  }

  const handleMouseUp = () => {
    isToolDrawingRef.current = false
    isDraggingRef.current = false
    setIsDragging(false)
  }

  // Mobile Touch Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (containerRef.current && e.touches.length > 0) {
      const containerRect = containerRef.current.getBoundingClientRect()
      setCursorPos({
        x: e.touches[0].clientX - containerRect.left,
        y: e.touches[0].clientY - containerRect.top,
      })
    }

    if (activeTool !== "pan") {
      isToolDrawingRef.current = true
      const touch = e.touches[0]
      applyToolAtPoint(touch.clientX, touch.clientY)
      return
    }

    if (e.touches.length === 1) {
      isDraggingRef.current = true
      setIsDragging(true)
      const touch = e.touches[0]
      dragScreenStartRef.current = { clientX: touch.clientX, clientY: touch.clientY }
      dragPanStartRef.current = { x: panPos.x, y: panPos.y }
    } else if (e.touches.length === 2) {
      isDraggingRef.current = false
      setIsDragging(false)
      const t1 = e.touches[0]
      const t2 = e.touches[1]
      touchStartDistRef.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
      initialZoomRef.current = zoom
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (containerRef.current && e.touches.length > 0) {
      const containerRect = containerRef.current.getBoundingClientRect()
      setCursorPos({
        x: e.touches[0].clientX - containerRect.left,
        y: e.touches[0].clientY - containerRect.top,
      })
    }

    if (activeTool !== "pan" && isToolDrawingRef.current) {
      const touch = e.touches[0]
      applyToolAtPoint(touch.clientX, touch.clientY)
      return
    }

    if (e.touches.length === 2 && touchStartDistRef.current) {
      const t1 = e.touches[0]
      const t2 = e.touches[1]
      const currentDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY)
      const scale = currentDist / touchStartDistRef.current
      const newZoom = Math.min(4, Math.max(0.2, Number((initialZoomRef.current * scale).toFixed(2))))
      setCroppedUrl(null)
      setZoom(newZoom)

      setPanPos((prev) => clampPan(prev.x, prev.y, newZoom))
    } else if (e.touches.length === 1 && isDraggingRef.current) {
      const touch = e.touches[0]
      let scaleRatio = 1
      if (containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect()
        scaleRatio = selectedPreset.widthPx / Math.max(1, containerRect.width)
      }

      const deltaScreenX = touch.clientX - dragScreenStartRef.current.clientX
      const deltaScreenY = touch.clientY - dragScreenStartRef.current.clientY

      const targetX = dragPanStartRef.current.x + deltaScreenX * scaleRatio
      const targetY = dragPanStartRef.current.y + deltaScreenY * scaleRatio

      const clamped = clampPan(targetX, targetY, zoom)
      setPanPos(clamped)
      setCroppedUrl(null)
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    isToolDrawingRef.current = false
    setCursorPos(null)
    if (e.touches.length < 2) {
      touchStartDistRef.current = null
    }
    if (e.touches.length === 0) {
      isDraggingRef.current = false
      setIsDragging(false)
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    const delta = e.deltaY < 0 ? 0.08 : -0.08
    const newZoom = Math.min(4, Math.max(0.2, Number((zoom + delta).toFixed(2))))
    setCroppedUrl(null)
    setZoom(newZoom)
    setPanPos((prev) => clampPan(prev.x, prev.y, newZoom))
  }

  const resetPosition = () => {
    const img = imageObjRef.current
    if (img) {
      const fitZoom = Math.max(
        selectedPreset.widthPx / img.naturalWidth,
        selectedPreset.heightPx / img.naturalHeight
      )
      setZoom(Number(fitZoom.toFixed(2)))
    } else {
      setZoom(1)
    }
    setPanPos({ x: 0, y: 0 })
    setRotation(0)
    setCroppedUrl(null)
  }

  const centerPhoto = () => {
    setPanPos({ x: 0, y: 0 })
    setCroppedUrl(null)
  }

  const movePhotoBy = (dx: number, dy: number) => {
    setPanPos((prev) => clampPan(prev.x + dx, prev.y + dy, zoom))
    setCroppedUrl(null)
  }

  // Intelligent binary-search JPEG quality optimization
  const generateCrop = async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    setIsProcessing(true)
    setError(null)

    try {
      const offscreen = document.createElement("canvas")
      offscreen.width = canvas.width
      offscreen.height = canvas.height
      const offCtx = offscreen.getContext("2d")
      if (offCtx) {
        offCtx.drawImage(canvas, 0, 0)
      }

      const targetBytes = targetKb * 1024
      let low = 0.1
      let high = 0.98
      let bestBlob: Blob | null = null

      for (let i = 0; i < 6; i++) {
        const q = (low + high) / 2
        const blob = await new Promise<Blob | null>((resolve) =>
          offscreen.toBlob(resolve, "image/jpeg", q)
        )
        if (!blob) break

        bestBlob = blob
        if (blob.size > targetBytes) {
          high = q
        } else {
          low = q
        }
      }

      if (bestBlob) {
        const url = URL.createObjectURL(bestBlob)
        setCroppedUrl(url)
        setCroppedSize(bestBlob.size)
      }
    } catch (err) {
      console.error("Crop error:", err)
      setError("Failed to crop image. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"] },
    maxFiles: 1,
    disabled: isProcessing,
  })

  // Calculate pixel size of cursor overlay on screen directly matching rendered canvas
  const canvasW = canvasRef.current?.getBoundingClientRect().width || 320
  const cursorSizePx = Math.max(12, (brushSize / selectedPreset.widthPx) * canvasW)

  // Active brush fill color hex for Pencil Cursor display
  let activeFillHex = "#FFFFFF"
  if (bgColor === "blue") activeFillHex = "#D6E4FF"
  else if (bgColor === "red") activeFillHex = "#FF4D4D"
  else if (bgColor === "gray") activeFillHex = "#E5E7EB"
  else if (bgColor === "custom") activeFillHex = customBgColor

  return (
    <div className="space-y-6">
      {!imageSrc ? (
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
              className="flex min-h-[240px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-10"
            >
              <input {...getInputProps()} />
              <div
                className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${
                  isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"
                }`}
              >
                <Upload className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-bold">
                {isDragActive ? "Drop photo or signature here" : "Select Photo or Signature File"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                Crop &amp; compress to exact dimensions for SSC, UPSC, Bank, Passport &amp; Govt portals
              </p>
              <p className="mt-1 text-xs text-muted-foreground/70">Supports JPG, JPEG, PNG up to 20MB</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Controls Panel */}
          <div className="md:col-span-5 space-y-4">
            <Card className="dark-glass-panel border-border/70 bg-card/85">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate text-foreground">{imageFile?.name}</p>
                    <p className="text-xs text-muted-foreground font-medium mt-0.5">
                      Original: {imageFile ? formatFileSize(imageFile.size) : ""}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setImageSrc(null)
                      setImageFile(null)
                      setCroppedUrl(null)
                    }}
                    className="text-xs font-semibold shrink-0"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Change
                  </Button>
                </div>

                {/* Preset Selector */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">Select Govt Exam / Passport Preset</Label>
                  <Select
                    value={selectedPreset.id}
                    onValueChange={(val) => {
                      const p = photoPresets.find((item) => item.id === val)
                      if (p) {
                        setSelectedPreset(p)
                        setTargetKb(p.defaultKb)
                        setTargetKbInput(String(p.defaultKb))
                        setCroppedUrl(null)
                      }
                    }}
                  >
                    <SelectTrigger className="w-full font-semibold text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {photoPresets.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.icon} {p.label} ({p.description})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Target KB File Size Input */}
                <div className="space-y-1.5 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold">Target File Size (KB)</Label>
                    <span className="text-xs font-bold text-primary">{targetKb} KB Target</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={5}
                      max={1000}
                      value={targetKbInput}
                      onChange={(e) => {
                        setTargetKbInput(e.target.value)
                        const val = parseInt(e.target.value)
                        if (!isNaN(val) && val > 0) {
                          setTargetKb(val)
                          setCroppedUrl(null)
                        }
                      }}
                      className="font-bold text-sm"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      {[
                        { label: "15KB (SSC Sign)", kb: 15 },
                        { label: "35KB (SSC Photo)", kb: 35 },
                        { label: "50KB (Passport)", kb: 50 },
                      ].map((preset) => (
                        <button
                          key={preset.kb}
                          type="button"
                          onClick={() => {
                            setTargetKb(preset.kb)
                            setTargetKbInput(String(preset.kb))
                            setCroppedUrl(null)
                          }}
                          className="text-[10px] font-bold px-2 py-1.5 rounded border border-border bg-muted/60 hover:bg-primary/20 hover:text-primary transition-colors"
                        >
                          {preset.kb}KB
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Zoom Controls */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold">Photo Zoom / Scale</Label>
                    <span className="text-xs font-mono font-bold text-primary">{Math.round(zoom * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => {
                        setCroppedUrl(null)
                        const newZ = Math.max(0.2, zoom - 0.1)
                        setZoom(newZ)
                        setPanPos((prev) => clampPan(prev.x, prev.y, newZ))
                      }}
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </Button>
                    <Slider
                      value={[zoom]}
                      min={0.2}
                      max={3}
                      step={0.05}
                      onValueChange={(val) => {
                        setCroppedUrl(null)
                        const newZ = val[0]
                        setZoom(newZ)
                        setPanPos((prev) => clampPan(prev.x, prev.y, newZ))
                      }}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => {
                        setCroppedUrl(null)
                        const newZ = Math.min(3, zoom + 0.1)
                        setZoom(newZ)
                        setPanPos((prev) => clampPan(prev.x, prev.y, newZ))
                      }}
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Rotation */}
                <div className="space-y-2 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold">Rotate Image</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setRotation((r) => (r + 90) % 360)
                      }}
                      className="text-xs h-8 font-semibold gap-1"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Rotate 90°
                    </Button>
                  </div>
                </div>

                {/* Background Color Fill Engine & Tools */}
                <div className="space-y-3 pt-2 border-t border-border/40">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold flex items-center gap-1">
                      <Palette className="h-3.5 w-3.5 text-primary" />
                      Background Color Fill
                    </Label>

                    {/* Restore Original Clean Photo Button */}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={restoreOriginalPhoto}
                      className="h-7 text-[11px] font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 px-2 gap-1"
                      title="Reset all background colors & restore clean original photo"
                    >
                      <Undo2 className="h-3 w-3" />
                      Restore Original
                    </Button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <Button
                      type="button"
                      variant={bgColor === "original" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setBgColor("original")
                      }}
                      className="text-[11px] h-8 font-bold px-1.5"
                    >
                      Original
                    </Button>
                    <Button
                      type="button"
                      variant={bgColor === "white" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setBgColor("white")
                      }}
                      className="text-[11px] h-8 font-bold px-1.5 gap-1"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-white border border-gray-400 shrink-0" />
                      White
                    </Button>
                    <Button
                      type="button"
                      variant={bgColor === "blue" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setBgColor("blue")
                      }}
                      className="text-[11px] h-8 font-bold px-1.5 gap-1"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#D6E4FF] border border-blue-400 shrink-0" />
                      Light Blue
                    </Button>
                    <Button
                      type="button"
                      variant={bgColor === "red" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setBgColor("red")
                      }}
                      className="text-[11px] h-8 font-bold px-1.5 gap-1"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D4D] shrink-0" />
                      Red
                    </Button>
                    <Button
                      type="button"
                      variant={bgColor === "gray" ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        setCroppedUrl(null)
                        setBgColor("gray")
                      }}
                      className="text-[11px] h-8 font-bold px-1.5 gap-1"
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB] border border-gray-400 shrink-0" />
                      Gray
                    </Button>
                    <label className={`flex items-center justify-center gap-1 rounded-md border text-[11px] h-8 font-bold px-1.5 cursor-pointer transition-colors ${
                      bgColor === "custom" ? "bg-primary text-primary-foreground border-primary" : "border-input hover:bg-accent"
                    }`}>
                      <input
                        type="color"
                        value={customBgColor}
                        onChange={(e) => {
                          setCroppedUrl(null)
                          setCustomBgColor(e.target.value)
                          setBgColor("custom")
                        }}
                        className="sr-only"
                      />
                      <span className="h-2.5 w-2.5 rounded-full border border-gray-400 shrink-0" style={{ backgroundColor: customBgColor }} />
                      Custom
                    </label>
                  </div>

                  {/* Eraser & Brush Manual Canvas Touch Tools */}
                  <div className="pt-2 border-t border-border/40 space-y-2.5">
                    <Label className="text-xs font-bold flex items-center justify-between">
                      <span>Manual Canvas Touch Tools:</span>
                      {(activeTool === "eraser" || activeTool === "brush") && (
                        <span className="text-[10px] font-mono font-bold text-primary">
                          Size: {brushSize}px
                        </span>
                      )}
                    </Label>

                    <div className="grid grid-cols-3 gap-1.5">
                      <Button
                        type="button"
                        variant={activeTool === "pan" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveTool("pan")}
                        className="text-[11px] h-8 font-bold gap-1"
                      >
                        <Move className="h-3 w-3" />
                        Move/Zoom
                      </Button>

                      <Button
                        type="button"
                        variant={activeTool === "eraser" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveTool("eraser")}
                        className={`text-[11px] h-8 font-bold gap-1 ${
                          activeTool === "eraser" ? "bg-rose-600 hover:bg-rose-700 text-white" : ""
                        }`}
                        title="Rub to ERASE wrong background color & restore original photo"
                      >
                        <Eraser className="h-3 w-3" />
                        Eraser (Wipe)
                      </Button>

                      <Button
                        type="button"
                        variant={activeTool === "brush" ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          if (bgColor === "original") setBgColor("white")
                          setActiveTool("brush")
                        }}
                        className={`text-[11px] h-8 font-bold gap-1 ${
                          activeTool === "brush" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""
                        }`}
                        title="Rub to PAINT background color manually"
                      >
                        <Paintbrush className="h-3 w-3" />
                        Color Pencil
                      </Button>
                    </div>

                    {(activeTool === "eraser" || activeTool === "brush") && (
                      <div className="space-y-3 p-3 rounded-xl border border-primary/30 bg-primary/5 animate-fade-in">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span>
                            {activeTool === "eraser"
                              ? "🧹 Eraser Mode: Rub finger/mouse to restore photo"
                              : "🖌️ Pencil Mode: Rub finger/mouse to paint BG color"}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={resetMaskCanvases}
                            className="h-6 text-[10px] font-bold text-rose-500 hover:text-rose-600 px-1.5 shrink-0"
                          >
                            <RefreshCcw className="h-3 w-3 mr-1" /> Clear Edits
                          </Button>
                        </div>

                        {/* Interactive Tool Diameter Size Slider with +/- Nudge Buttons */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                            <span>Adjust Pencil / Eraser Size</span>
                            <span className="text-primary font-black">{brushSize}px</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 shrink-0"
                              onClick={() => setBrushSize((s) => Math.max(4, s - 2))}
                              title="Decrease Tool Size"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <Slider
                              value={[brushSize]}
                              min={4}
                              max={80}
                              step={2}
                              onValueChange={(val) => setBrushSize(val[0])}
                              className="flex-1"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 shrink-0"
                              onClick={() => setBrushSize((s) => Math.min(80, s + 2))}
                              title="Increase Tool Size"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          {/* Quick Size Presets */}
                          <div className="flex items-center justify-between gap-1 pt-1">
                            <span className="text-[10px] font-bold text-muted-foreground shrink-0">Quick Sizes:</span>
                            <div className="flex items-center gap-1">
                              {[
                                { label: "Fine 6px", size: 6 },
                                { label: "Small 14px", size: 14 },
                                { label: "Med 26px", size: 26 },
                                { label: "Large 42px", size: 42 },
                                { label: "Heavy 60px", size: 60 },
                              ].map((p) => (
                                <button
                                  key={p.size}
                                  type="button"
                                  onClick={() => setBrushSize(p.size)}
                                  className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border transition-colors ${
                                    brushSize === p.size
                                      ? "bg-primary text-white border-primary shadow-xs"
                                      : "border-border/60 bg-background text-muted-foreground hover:border-primary/50"
                                  }`}
                                >
                                  {p.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Button
              type="button"
              onClick={generateCrop}
              disabled={isProcessing}
              className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white hover:opacity-95 transition-opacity"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              {isProcessing ? "Processing & Compressing..." : `Apply, Crop & Compress to ${targetKb} KB`}
            </Button>
          </div>

          {/* Canvas Preview & Interactive Area */}
          <div className="md:col-span-7 space-y-4 flex flex-col items-center justify-center">
            <Card className="dark-glass-panel border-border/70 bg-card/85 w-full p-4 flex flex-col items-center justify-center space-y-3">
              <div className="flex items-center justify-between w-full flex-wrap gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-foreground truncate">
                  {activeTool === "eraser" ? (
                    <span className="text-rose-500 flex items-center gap-1">
                      <Eraser className="h-4 w-4 shrink-0" /> Rub finger/mouse to erase wrong color &amp; restore photo
                    </span>
                  ) : activeTool === "brush" ? (
                    <span className="text-emerald-500 flex items-center gap-1">
                      <Paintbrush className="h-4 w-4 shrink-0" /> Rub finger/mouse to paint background color
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Move className="h-4 w-4 text-primary animate-pulse shrink-0" /> Drag to Move • Scroll / Pinch to Zoom
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={restoreOriginalPhoto}
                    className="text-xs h-7 font-bold gap-1 px-2 text-rose-500 hover:text-rose-600 border-rose-500/30 hover:border-rose-500/60"
                  >
                    <Undo2 className="h-3 w-3" /> Restore Photo
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={centerPhoto}
                    className="text-xs h-7 font-bold gap-1 px-2"
                  >
                    <Focus className="h-3 w-3 text-primary" /> Center
                  </Button>
                </div>
              </div>

              {/* Interactive Canvas Container */}
              <div
                ref={containerRef}
                className={`relative overflow-hidden border-2 rounded-xl bg-black/10 dark:bg-white/10 select-none shadow-xl flex items-center justify-center touch-none transition-colors ${
                  activeTool === "eraser"
                    ? "cursor-crosshair border-rose-500 ring-4 ring-rose-500/30"
                    : activeTool === "brush"
                    ? "cursor-crosshair border-emerald-500 ring-4 ring-emerald-500/30"
                    : isDragging
                    ? "cursor-grabbing border-primary ring-4 ring-primary/30"
                    : "cursor-grab hover:border-primary border-primary/70"
                }`}
                style={{
                  width: `${Math.min(selectedPreset.widthPx, 320)}px`,
                  height: `${Math.min(selectedPreset.heightPx, 380)}px`,
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onWheel={handleWheel}
              >
                <canvas ref={canvasRef} className="max-w-full max-h-full object-contain pointer-events-none block" />

                {/* Sleek Realistic Dual-Ring Tool Cursor Overlay */}
                {cursorPos && (activeTool === "eraser" || activeTool === "brush") && (
                  <div
                    style={{
                      left: `${cursorPos.x}px`,
                      top: `${cursorPos.y}px`,
                      width: `${cursorSizePx}px`,
                      height: `${cursorSizePx}px`,
                    }}
                    className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-2xl transition-transform ${
                      activeTool === "eraser"
                        ? "border-white/90 ring-2 ring-black/50 bg-white/20 dark:bg-black/30 backdrop-blur-[1px]"
                        : "border-white/90 ring-2 ring-emerald-500/60 bg-emerald-500/30 backdrop-blur-[1px]"
                    }`}
                  >
                    {/* Realistic Precision Crosshair / Tool Icon */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      {activeTool === "eraser" ? (
                        <div className="flex items-center justify-center relative">
                          <span className="absolute w-2 h-0.5 bg-rose-500" />
                          <span className="absolute h-2 w-0.5 bg-rose-500" />
                          <Eraser className="h-3.5 w-3.5 text-rose-500 drop-shadow-md relative z-10" />
                        </div>
                      ) : (
                        <div className="flex items-center justify-center relative">
                          <span className="h-2 w-2 rounded-full border border-white" style={{ backgroundColor: activeFillHex }} />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Fine-Tuning Arrow Nudge Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] font-bold text-muted-foreground">Nudge Position:</span>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => movePhotoBy(-10, 0)} title="Move Left">
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => movePhotoBy(0, -10)} title="Move Up">
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => movePhotoBy(0, 10)} title="Move Down">
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button type="button" variant="outline" size="icon" className="h-7 w-7" onClick={() => movePhotoBy(10, 0)} title="Move Right">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Pre-allocated Download Area */}
              <div className="w-full min-h-[76px] flex flex-col items-center justify-center pt-3 border-t border-border/40 shrink-0">
                {croppedUrl ? (
                  <div className="w-full space-y-2 text-center">
                    <div className="inline-flex items-center gap-1.5 text-xs text-primary font-bold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Ready! {formatFileSize(croppedSize)} (Target: {targetKb} KB)</span>
                    </div>
                    <a
                      href={croppedUrl}
                      download={`${imageFile?.name.replace(/\.[^/.]+$/, "")}_${selectedPreset.id}_${targetKb}kb.jpg`}
                      className="w-full h-11 inline-flex items-center justify-center rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-md hover:opacity-90 transition-opacity gap-2"
                    >
                      <Download className="h-4 w-4" />
                      Download {selectedPreset.label} ({formatFileSize(croppedSize)})
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground font-medium text-center">
                    Adjust photo framing or background &amp; click &ldquo;Apply, Crop &amp; Compress&rdquo;
                  </p>
                )}
              </div>
            </Card>
          </div>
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