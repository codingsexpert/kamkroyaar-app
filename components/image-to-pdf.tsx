"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument, PageSizes } from "pdf-lib"
import Image from "next/image"
import {
  Upload,
  X,
  Download,
  FileText,
  ArrowUp,
  ArrowDown,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  ImageIcon,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatFileSize } from "@/lib/file-utils"

type PageSizeOption = "a4" | "letter" | "fit"
type OrientationOption = "portrait" | "landscape"
type MarginOption = "none" | "small" | "big"

interface ImageItem {
  id: string
  file: File
  preview: string
  width: number
  height: number
}

export function ImageToPdf() {
  const [images, setImages] = useState<ImageItem[]>([])
  const [pageSize, setPageSize] = useState<PageSizeOption>("a4")
  const [orientation, setOrientation] = useState<OrientationOption>("portrait")
  const [margin, setMargin] = useState<MarginOption>("small")

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)
  const [pageCount, setPageCount] = useState<number>(0)

  const readImageDimensions = (file: File): Promise<{ width: number; height: number; preview: string }> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const img = new window.Image()
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight, preview: url })
      img.onerror = () => reject(new Error("Invalid image"))
      img.src = url
    })
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)

    if (rejectedFiles.length > 0) {
      setError("Please select valid JPEG, PNG, or WebP images.")
      return
    }

    const newItems: ImageItem[] = []
    for (const file of acceptedFiles) {
      try {
        const { width, height, preview } = await readImageDimensions(file)
        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          preview,
          width,
          height,
        })
      } catch {
        // Skip unreadable files
      }
    }

    setImages((prev) => [...prev, ...newItems])
  }, [])

  const moveUp = (index: number) => {
    if (index === 0) return
    setOutputUrl(null)
    setImages((prev) => {
      const copy = [...prev]
      const temp = copy[index - 1]
      copy[index - 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  const moveDown = (index: number) => {
    if (index === images.length - 1) return
    setOutputUrl(null)
    setImages((prev) => {
      const copy = [...prev]
      const temp = copy[index + 1]
      copy[index + 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  const removeImage = (id: string) => {
    setOutputUrl(null)
    setImages((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target) URL.revokeObjectURL(target.preview)
      return prev.filter((item) => item.id !== id)
    })
  }

  const clearAll = () => {
    images.forEach((item) => URL.revokeObjectURL(item.preview))
    setImages([])
    setOutputUrl(null)
    setError(null)
  }

  const generatePdf = async () => {
    if (images.length === 0) return

    setIsGenerating(true)
    setError(null)

    try {
      const pdfDoc = await PDFDocument.create()

      const marginPx = margin === "none" ? 0 : margin === "small" ? 15 : 30

      for (const item of images) {
        const imageBytes = await item.file.arrayBuffer()
        let pdfImage
        if (item.file.type === "image/png") {
          pdfImage = await pdfDoc.embedPng(imageBytes)
        } else {
          // Convert WebP/BMP to JPEG via Canvas if needed
          if (item.file.type === "image/webp") {
            const canvas = document.createElement("canvas")
            canvas.width = item.width
            canvas.height = item.height
            const ctx = canvas.getContext("2d")
            const img = new window.Image()
            await new Promise((res) => {
              img.onload = res
              img.src = item.preview
            })
            ctx?.drawImage(img, 0, 0)
            const jpegBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.9))
            if (jpegBlob) {
              const jpegBytes = await jpegBlob.arrayBuffer()
              pdfImage = await pdfDoc.embedJpg(jpegBytes)
            } else {
              pdfImage = await pdfDoc.embedJpg(imageBytes)
            }
          } else {
            pdfImage = await pdfDoc.embedJpg(imageBytes)
          }
        }

        let pageWidth: number
        let pageHeight: number

        if (pageSize === "a4") {
          pageWidth = PageSizes.A4[0]
          pageHeight = PageSizes.A4[1]
        } else if (pageSize === "letter") {
          pageWidth = PageSizes.Letter[0]
          pageHeight = PageSizes.Letter[1]
        } else {
          // Fit page to image size
          pageWidth = item.width + marginPx * 2
          pageHeight = item.height + marginPx * 2
        }

        if (orientation === "landscape" && pageSize !== "fit") {
          const temp = pageWidth
          pageWidth = pageHeight
          pageHeight = temp
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight])

        const availableWidth = pageWidth - marginPx * 2
        const availableHeight = pageHeight - marginPx * 2

        const imageRatio = item.width / item.height
        const availableRatio = availableWidth / availableHeight

        let drawWidth = availableWidth
        let drawHeight = availableHeight

        if (imageRatio > availableRatio) {
          drawHeight = availableWidth / imageRatio
        } else {
          drawWidth = availableHeight * imageRatio
        }

        const x = marginPx + (availableWidth - drawWidth) / 2
        const y = marginPx + (availableHeight - drawHeight) / 2

        page.drawImage(pdfImage, {
          x,
          y,
          width: drawWidth,
          height: drawHeight,
        })
      }

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const outputName = `pixlexpert_images_${Date.now()}.pdf`
      setOutputUrl(url)
      setOutputFileName(outputName)
      setOutputSize(blob.size)
      setPageCount(images.length)
    } catch {
      setError("Failed to create PDF. Please check if your images are valid.")
    } finally {
      setIsGenerating(false)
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

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    disabled: isGenerating,
  })

  return (
    <div className="space-y-6">
      {/* Dropzone */}
      <Card
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
            : isGenerating
            ? "dark-glass-panel border-muted opacity-50 cursor-not-allowed"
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
              <ImageIcon className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
            </div>
            <p className="text-xl font-semibold">
              {isDragActive ? "Drop images here" : "Select or Drop Images to Convert to PDF"}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Combine multiple JPG, PNG, or WebP photos into a single PDF document
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                JPG / PNG / WebP
              </span>
              <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                Multi-file Support
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {images.length > 0 && (
        <div className="space-y-6">
          {/* PDF Page Settings */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <Sliders className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-sm">PDF Page Setup</h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {/* Page Size */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Page Size</Label>
                  <Select value={pageSize} onValueChange={(v) => { setOutputUrl(null); setPageSize(v as PageSizeOption); }}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="a4">A4 (Standard)</SelectItem>
                      <SelectItem value="letter">Letter</SelectItem>
                      <SelectItem value="fit">Fit Page to Image Size</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Orientation */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Orientation</Label>
                  <Select
                    value={orientation}
                    disabled={pageSize === "fit"}
                    onValueChange={(v) => { setOutputUrl(null); setOrientation(v as OrientationOption); }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait (Vertical)</SelectItem>
                      <SelectItem value="landscape">Landscape (Horizontal)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Margin */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Page Margin</Label>
                  <Select value={margin} onValueChange={(v) => { setOutputUrl(null); setMargin(v as MarginOption); }}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small Margin (15px)</SelectItem>
                      <SelectItem value="none">No Margin (Full Bleed)</SelectItem>
                      <SelectItem value="big">Big Margin (30px)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Image List */}
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Selected Images ({images.length})</h3>
            <Button variant="ghost" size="sm" onClick={clearAll} disabled={isGenerating}>
              Clear All
            </Button>
          </div>

          <div className="space-y-2.5">
            {images.map((item, index) => (
              <Card key={item.id} className="dark-glass-panel overflow-hidden border-border/60">
                <CardContent className="p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => moveUp(index)}
                        disabled={index === 0 || isGenerating}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => moveDown(index)}
                        disabled={index === images.length - 1 || isGenerating}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/50 bg-muted">
                      <Image src={item.preview} alt={item.file.name} fill unoptimized className="object-cover" />
                    </div>

                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{item.file.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatFileSize(item.file.size)} • {item.width}x{item.height}px • Page {index + 1}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeImage(item.id)}
                    disabled={isGenerating}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Action Button */}
          {!outputUrl ? (
            <Button
              onClick={generatePdf}
              disabled={isGenerating || images.length === 0}
              className="w-full h-12 text-base font-semibold shadow-lg"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Generating PDF Document...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Convert {images.length} Image{images.length > 1 ? "s" : ""} to PDF
                </>
              )}
            </Button>
          ) : (
            <Card className="border-primary/40 bg-primary/5 p-6 text-center space-y-4 animate-fade-in-up">
              <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="h-8 w-8 animate-success-pop" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">PDF Document Ready!</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Combined {pageCount} Images • Size: {formatFileSize(outputSize)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button onClick={downloadPdf} className="w-full sm:w-auto h-11 px-6 font-medium gap-2">
                  <Download className="h-5 w-5" />
                  Download PDF Document
                </Button>
                <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6">
                  Convert More Images
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
