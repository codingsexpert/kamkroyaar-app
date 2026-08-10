"use client"

import { useCallback, useState, useEffect, useRef } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"
import {
  Upload,
  X,
  Download,
  FileText,
  Hash,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Eye,
  Type,
  Palette,
  Square,
  Move,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { formatFileSize } from "@/lib/file-utils"

type PositionPreset = "bottom-center" | "bottom-right" | "bottom-left" | "top-center" | "top-right" | "top-left" | "custom"

interface NumPos {
  xPercent: number // 0 to 100
  yPercent: number // 0 to 100
}

export function PdfPageNumberer() {
  const [file, setFile] = useState<File | null>(null)
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null)
  const [totalPagesCount, setTotalPagesCount] = useState<number>(0)

  // Page Numbering Controls
  const [preset, setPreset] = useState<PositionPreset>("bottom-center")
  const [formatStyle, setFormatStyle] = useState<string>("Page N of M")
  const [fontSize, setFontSize] = useState<number>(18)
  const [textColorHex, setTextColorHex] = useState<string>("#000000") // Black default text

  // Interactive Drag & Drop Position State
  const [numPos, setNumPos] = useState<NumPos>({ xPercent: 40, yPercent: 92 })
  const [isDraggingNum, setIsDraggingNum] = useState(false)

  // Background Fill Controls
  const [bgEnable, setBgEnable] = useState<boolean>(true)
  const [bgColorHex, setBgColorHex] = useState<string>("#ffffff") // White default background pill
  const [bgOpacity, setBgOpacity] = useState<number>(0.9)

  const [skipFirstPage, setSkipFirstPage] = useState<boolean>(false)
  const [startFromNumber, setStartFromNumber] = useState<number>(1)

  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)

  const previewContainerRef = useRef<HTMLDivElement | null>(null)
  const dragOffsetRef = useRef<{ xPercent: number; yPercent: number }>({ xPercent: 0, yPercent: 0 })

  const invalidateOutput = useCallback(() => {
    if (outputUrl) {
      setOutputUrl(null)
    }
  }, [outputUrl])

  // Load PDF Page 1 Preview & Count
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

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    const pdfFile = acceptedFiles[0]
    setFile(pdfFile)
    await loadPdfPreview(pdfFile)
  }, [])

  const hexToRgb = (hex: string) => {
    const clean = hex.replace("#", "")
    const r = parseInt(clean.substring(0, 2), 16) / 255 || 0
    const g = parseInt(clean.substring(2, 4), 16) / 255 || 0
    const b = parseInt(clean.substring(4, 6), 16) / 255 || 0
    return rgb(r, g, b)
  }

  const generateFormattedText = (pageNum: number, totalPages: number): string => {
    if (formatStyle === "Page N of M") return `Page ${pageNum} of ${totalPages}`
    if (formatStyle === "N / M") return `${pageNum} / ${totalPages}`
    if (formatStyle === "Page N") return `Page ${pageNum}`
    if (formatStyle === "- N -") return `- ${pageNum} -`
    return `${pageNum}`
  }

  // Handle Preset Position Buttons
  const applyPresetPosition = (p: PositionPreset) => {
    setPreset(p)
    invalidateOutput()

    if (p === "bottom-center") setNumPos({ xPercent: 40, yPercent: 92 })
    else if (p === "bottom-right") setNumPos({ xPercent: 70, yPercent: 92 })
    else if (p === "bottom-left") setNumPos({ xPercent: 5, yPercent: 92 })
    else if (p === "top-center") setNumPos({ xPercent: 40, yPercent: 4 })
    else if (p === "top-right") setNumPos({ xPercent: 70, yPercent: 4 })
    else if (p === "top-left") setNumPos({ xPercent: 5, yPercent: 4 })
  }

  // Interactive Dragging Handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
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
      xPercent: cursorXPercent - numPos.xPercent,
      yPercent: cursorYPercent - numPos.yPercent,
    }

    setPreset("custom")
    setIsDraggingNum(true)
  }

  const handleDragMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      if (!isDraggingNum || !previewContainerRef.current) return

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

      newX = Math.max(0, Math.min(newX, 85))
      newY = Math.max(0, Math.min(newY, 94))

      setNumPos({
        xPercent: Math.round(newX * 10) / 10,
        yPercent: Math.round(newY * 10) / 10,
      })
    },
    [isDraggingNum]
  )

  const handleDragEnd = useCallback(() => {
    setIsDraggingNum(false)
  }, [])

  useEffect(() => {
    if (isDraggingNum) {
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
  }, [isDraggingNum, handleDragMove, handleDragEnd])

  // Main Page Number Stamp Engine with Mathematical Vertical Centering & Rounded Pill Caps
  const addPageNumbers = async () => {
    if (!file) return

    setIsProcessing(true)
    setError(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer.slice(0), { ignoreEncryption: true })
      const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
      const pages = pdfDoc.getPages()
      const totalPages = pages.length
      const textRgb = hexToRgb(textColorHex)

      pages.forEach((page, index) => {
        if (skipFirstPage && index === 0) return

        const { width: pageW, height: pageH } = page.getSize()
        const currentDisplayNum = index - (skipFirstPage ? 1 : 0) + startFromNumber
        const totalDisplayCount = skipFirstPage ? totalPages - 1 : totalPages

        const text = generateFormattedText(currentDisplayNum, totalDisplayCount)
        const textWidth = font.widthOfTextAtSize(text, fontSize)

        const drawX = (numPos.xPercent / 100) * pageW
        const drawY = pageH - (numPos.yPercent / 100) * pageH - fontSize

        const padX = bgEnable ? Math.max(14, fontSize * 0.6) : 0
        const padY = bgEnable ? Math.max(8, fontSize * 0.35) : 0

        const safeX = Math.max(padX + 10, Math.min(drawX, pageW - textWidth - padX - 10))
        const safeY = Math.max(padY + 10, Math.min(drawY, pageH - fontSize - padY - 10))

        // Draw Smooth Rounded Pill Badge (Center Rectangle + Left Circle + Right Circle)
        if (bgEnable) {
          const rectW = textWidth + padX * 2
          const rectH = fontSize + padY * 2
          // Mathematical center alignment formula: rectY center aligns exactly with text center
          const rectX = safeX - padX
          const rectY = safeY - 0.25 * fontSize - padY
          const radius = rectH / 2

          const bgRgb = hexToRgb(bgColorHex)

          if (rectW > radius * 2) {
            // 1. Center Rectangle
            page.drawRectangle({
              x: rectX + radius,
              y: rectY,
              width: rectW - radius * 2,
              height: rectH,
              color: bgRgb,
              opacity: bgOpacity,
            })

            // 2. Left Semicircle Cap
            page.drawCircle({
              x: rectX + radius,
              y: rectY + radius,
              size: radius,
              color: bgRgb,
              opacity: bgOpacity,
            })

            // 3. Right Semicircle Cap
            page.drawCircle({
              x: rectX + rectW - radius,
              y: rectY + radius,
              size: radius,
              color: bgRgb,
              opacity: bgOpacity,
            })
          } else {
            page.drawRectangle({
              x: rectX,
              y: rectY,
              width: rectW,
              height: rectH,
              color: bgRgb,
              opacity: bgOpacity,
            })
          }
        }

        // Draw Perfectly Centered Text
        page.drawText(text, {
          x: safeX,
          y: safeY,
          size: fontSize,
          font,
          color: textRgb,
        })
      })

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_numbered.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err) {
      console.error("Page Numbering Error:", err)
      setError("Failed to add page numbers. Please check if the PDF file is valid.")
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
                <Hash className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-bold">
                {isDragActive ? "Drop PDF file here" : "Select PDF Document for Page Numbers"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                Add drag-and-drop page numbers, custom font sizes, text color &amp; background box colors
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

          {/* Interactive Drag & Drop PDF Page Number Preview */}
          {pdfPreviewUrl && (
            <Card className="dark-glass-panel border-border/70 bg-card/85 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Move className="h-4 w-4 text-primary animate-pulse shrink-0" />
                  <span className="text-xs font-extrabold text-foreground">
                    Interactive Drag-and-Drop Page Number Preview
                  </span>
                </div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Move className="h-3 w-3" />
                  <span>Drag page number anywhere on screen</span>
                </span>
              </div>

              {/* PDF Preview Canvas Container */}
              <div className="flex items-center justify-center p-2 bg-gray-300 dark:bg-gray-900 rounded-xl overflow-hidden shadow-md min-h-[300px]">
                <div
                  ref={previewContainerRef}
                  className="relative inline-block max-w-full overflow-hidden select-none touch-none rounded-lg shadow-sm"
                >
                  {/* PDF Page Canvas Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pdfPreviewUrl}
                    alt="PDF Preview"
                    className="w-full h-auto max-h-[560px] object-contain pointer-events-none block"
                  />

                  {/* Draggable Rounded Pill Page Number Overlay */}
                  {!skipFirstPage && (
                    <div
                      onMouseDown={handleDragStart}
                      onTouchStart={handleDragStart}
                      style={{
                        left: `${numPos.xPercent}%`,
                        top: `${numPos.yPercent}%`,
                        color: textColorHex,
                        fontSize: `${fontSize * 0.85}px`,
                        backgroundColor: bgEnable ? bgColorHex : "transparent",
                        opacity: bgEnable ? bgOpacity : 1,
                        touchAction: "none",
                      }}
                      className={`absolute cursor-grab active:cursor-grabbing font-extrabold tracking-wider px-5 py-2 rounded-full shadow-lg border border-primary/40 backdrop-blur-xs select-none flex items-center justify-center text-center ${
                        isDraggingNum ? "ring-4 ring-primary/40 shadow-2xl scale-105" : "hover:border-primary"
                      }`}
                    >
                      <div className="relative group flex items-center justify-center gap-1.5 leading-none">
                        <span className="text-[10px] opacity-60">⠿</span>
                        <span>{generateFormattedText(startFromNumber, totalPagesCount || 1)}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Position Presets */}
              <div className="space-y-1.5 pt-2 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Quick Position Presets:</span>
                  <span className="text-xs font-mono font-bold text-primary">
                    X: {numPos.xPercent}% | Y: {numPos.yPercent}%
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {[
                    { id: "bottom-center", label: "Footer Center" },
                    { id: "bottom-right", label: "Footer Right" },
                    { id: "bottom-left", label: "Footer Left" },
                    { id: "top-center", label: "Header Center" },
                    { id: "top-right", label: "Header Right" },
                    { id: "top-left", label: "Header Left" },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPresetPosition(p.id as PositionPreset)}
                      className={`text-[10px] py-1.5 px-1 rounded-lg border font-bold text-center transition-all truncate ${
                        preset === p.id
                          ? "bg-primary text-white border-primary shadow-xs"
                          : "border-border/60 bg-background text-muted-foreground hover:text-primary hover:border-primary/50"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </Card>
          )}

          {/* Numbering Customization Controls */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 space-y-5">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <Sliders className="h-4 w-4 text-primary" />
                <h3 className="font-extrabold text-sm text-foreground">Page Numbering Settings</h3>
              </div>

              {/* Number Format Control */}
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">Number Format Style</Label>
                <Select
                  value={formatStyle}
                  onValueChange={(v) => {
                    invalidateOutput()
                    setFormatStyle(v)
                  }}
                >
                  <SelectTrigger className="w-full font-semibold text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Page N of M">Page 1 of 10</SelectItem>
                    <SelectItem value="N / M">1 / 10</SelectItem>
                    <SelectItem value="Page N">Page 1</SelectItem>
                    <SelectItem value="- N -">- 1 -</SelectItem>
                    <SelectItem value="N">1</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Font Size Slider & Color Pickers */}
              <div className="grid gap-5 sm:grid-cols-3 pt-2 border-t border-border/40">
                {/* Font Size Control */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1">
                      <Type className="h-3.5 w-3.5 text-primary" />
                      Font Size
                    </span>
                    <span className="text-primary font-black">{fontSize} px</span>
                  </div>
                  <Slider
                    min={10}
                    max={48}
                    step={1}
                    value={[fontSize]}
                    onValueChange={(val) => {
                      invalidateOutput()
                      setFontSize(val[0])
                    }}
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground font-semibold">
                    <span>10px Small</span>
                    <span>24px Medium</span>
                    <span>48px Extra Large</span>
                  </div>
                </div>

                {/* Text Color Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1">
                      <Palette className="h-3.5 w-3.5 text-primary" />
                      Text Color
                    </span>
                    <span className="text-[10px] font-mono font-bold text-primary px-1.5 py-0.5 rounded bg-muted">
                      {textColorHex.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={textColorHex}
                      onChange={(e) => {
                        invalidateOutput()
                        setTextColorHex(e.target.value)
                      }}
                      className="w-10 h-9 p-1 cursor-pointer rounded-lg border-border shrink-0"
                    />
                    <Input
                      type="text"
                      value={textColorHex}
                      onChange={(e) => {
                        invalidateOutput()
                        setTextColorHex(e.target.value)
                      }}
                      placeholder="#000000"
                      className="font-mono text-xs font-bold uppercase"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    {["#000000", "#1e293b", "#dc2626", "#2563eb", "#059669", "#7c3aed", "#ffffff"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          invalidateOutput()
                          setTextColorHex(c)
                        }}
                        style={{ backgroundColor: c }}
                        className={`h-5 w-5 rounded-full border transition-transform ${
                          textColorHex.toLowerCase() === c.toLowerCase() ? "scale-125 ring-2 ring-primary ring-offset-2" : "border-border/60 hover:scale-110"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Background Box Fill Color Picker */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-1">
                      <Square className="h-3.5 w-3.5 text-primary" />
                      Background Pill Badge
                    </span>
                    <Switch
                      checked={bgEnable}
                      onCheckedChange={(val) => {
                        invalidateOutput()
                        setBgEnable(val)
                      }}
                    />
                  </div>

                  {bgEnable ? (
                    <div className="space-y-2 animate-fade-in-up">
                      <div className="flex items-center gap-2">
                        <Input
                          type="color"
                          value={bgColorHex}
                          onChange={(e) => {
                            invalidateOutput()
                            setBgColorHex(e.target.value)
                          }}
                          className="w-10 h-9 p-1 cursor-pointer rounded-lg border-border shrink-0"
                        />
                        <Input
                          type="text"
                          value={bgColorHex}
                          onChange={(e) => {
                            invalidateOutput()
                            setBgColorHex(e.target.value)
                          }}
                          placeholder="#ffffff"
                          className="font-mono text-xs font-bold uppercase"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {["#ffffff", "#f3f4f6", "#fef3c7", "#fee2e2", "#e0e7ff", "#000000"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              invalidateOutput()
                              setBgColorHex(c)
                            }}
                            style={{ backgroundColor: c }}
                            className={`h-5 w-5 rounded-full border transition-transform ${
                              bgColorHex.toLowerCase() === c.toLowerCase() ? "scale-125 ring-2 ring-primary ring-offset-2" : "border-border/60 hover:scale-110"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[10px] text-muted-foreground pt-1">
                      No background fill (transparent page numbers)
                    </p>
                  )}
                </div>
              </div>

              {/* Cover Page Options */}
              <div className="pt-2 border-t border-border/40 flex items-center justify-between">
                <Label className="text-xs font-bold cursor-pointer" htmlFor="skip-cover">
                  Skip Cover Page (Page 1)
                </Label>
                <Switch
                  id="skip-cover"
                  checked={skipFirstPage}
                  onCheckedChange={(val) => {
                    invalidateOutput()
                    setSkipFirstPage(val)
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Action & Output Section */}
          <div className="space-y-4 pt-2">
            <Button
              onClick={addPageNumbers}
              disabled={isProcessing}
              className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white hover:opacity-95 transition-opacity"
              size="lg"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Stamping Page Numbers to PDF...
                </>
              ) : (
                <>
                  <Hash className="mr-2 h-5 w-5" />
                  {outputUrl ? "Re-Apply & Export Updated Page Numbers" : "Add Page Numbers to PDF"}
                </>
              )}
            </Button>

            {outputUrl && (
              <Card className="border-emerald-500/40 bg-emerald-500/10 p-5 text-center space-y-3 animate-fade-in-up">
                <div className="inline-flex p-2.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-7 w-7 animate-success-pop" />
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-foreground">Page Numbers Added Successfully!</h4>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">Size: {formatFileSize(outputSize)}</p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                    <Download className="h-5 w-5" />
                    Download Numbered PDF
                  </Button>
                  <Button variant="outline" onClick={reset} className="w-full sm:w-auto h-11 px-6 font-semibold">
                    Upload New PDF File
                  </Button>
                </div>
              </Card>
            )}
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