"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import Image from "next/image"
import {
  Upload,
  X,
  Download,
  FileType,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sliders,
  Sparkles,
  ArrowRight,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { formatFileSize } from "@/lib/file-utils"

type OutputFormat = "jpeg" | "png" | "webp"

interface ConvertedFile {
  id: string
  file: File
  preview: string
  originalWidth: number
  originalHeight: number
  status: "idle" | "converting" | "done" | "error"
  outputBlob?: Blob
  outputPreview?: string
  outputSize?: number
  outputFileName?: string
  error?: string
}

export function ImageConverter() {
  const [files, setFiles] = useState<ConvertedFile[]>([])
  const [targetFormat, setTargetFormat] = useState<OutputFormat>("png")
  const [quality, setQuality] = useState<number>(90)
  const [resizeMode, setResizeMode] = useState<"original" | "custom">("original")
  const [customWidth, setCustomWidth] = useState<string>("")
  const [customHeight, setCustomHeight] = useState<string>("")
  const [keepAspect, setKeepAspect] = useState<boolean>(true)

  const [isConverting, setIsConverting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const readImageDimensions = (file: File): Promise<{ width: number; height: number; preview: string }> => {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file)
      const img = new window.Image()
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight, preview: url })
      }
      img.onerror = () => {
        reject(new Error("Invalid image file"))
      }
      img.src = url
    })
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)

    if (rejectedFiles.length > 0) {
      setError("Please select valid image files (JPEG, PNG, WebP, GIF, BMP).")
      return
    }

    const newItems: ConvertedFile[] = []
    for (const file of acceptedFiles) {
      try {
        const { width, height, preview } = await readImageDimensions(file)
        newItems.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          preview,
          originalWidth: width,
          originalHeight: height,
          status: "idle",
        })
      } catch {
        // Skip unreadable files
      }
    }

    setFiles((prev) => [...prev, ...newItems])
  }, [])

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id)
      if (target) {
        URL.revokeObjectURL(target.preview)
        if (target.outputPreview) URL.revokeObjectURL(target.outputPreview)
      }
      return prev.filter((f) => f.id !== id)
    })
  }

  const clearAll = () => {
    files.forEach((f) => {
      URL.revokeObjectURL(f.preview)
      if (f.outputPreview) URL.revokeObjectURL(f.outputPreview)
    })
    setFiles([])
    setError(null)
  }

  const convertSingleImage = (item: ConvertedFile): Promise<{ blob: Blob; width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const img = new window.Image()
      img.onload = () => {
        let targetW = item.originalWidth
        let targetH = item.originalHeight

        if (resizeMode === "custom") {
          const userW = parseInt(customWidth, 10)
          const userH = parseInt(customHeight, 10)

          if (!isNaN(userW) && userW > 0 && !isNaN(userH) && userH > 0) {
            targetW = userW
            targetH = userH
          } else if (!isNaN(userW) && userW > 0 && keepAspect) {
            targetW = userW
            targetH = Math.round((userW / item.originalWidth) * item.originalHeight)
          } else if (!isNaN(userH) && userH > 0 && keepAspect) {
            targetH = userH
            targetW = Math.round((userH / item.originalHeight) * item.originalWidth)
          }
        }

        const canvas = document.createElement("canvas")
        canvas.width = targetW
        canvas.height = targetH

        const ctx = canvas.getContext("2d")
        if (!ctx) {
          reject(new Error("Canvas context creation failed"))
          return
        }

        // Fill white background for PNG with transparency -> JPEG conversion
        if (targetFormat === "jpeg") {
          ctx.fillStyle = "#FFFFFF"
          ctx.fillRect(0, 0, targetW, targetH)
        }

        ctx.drawImage(img, 0, 0, targetW, targetH)

        const mimeType = targetFormat === "jpeg" ? "image/jpeg" : targetFormat === "png" ? "image/png" : "image/webp"
        const qualityVal = targetFormat === "png" ? undefined : quality / 100

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve({ blob, width: targetW, height: targetH })
            } else {
              reject(new Error("Image conversion failed"))
            }
          },
          mimeType,
          qualityVal
        )
      }

      img.onerror = () => reject(new Error("Failed to load image for conversion"))
      img.src = item.preview
    })
  }

  const handleConvert = async () => {
    if (files.length === 0) return

    setIsConverting(true)
    setError(null)

    const updatedFiles = [...files]

    for (let i = 0; i < updatedFiles.length; i++) {
      const item = updatedFiles[i]
      setFiles((prev) => prev.map((f) => (f.id === item.id ? { ...f, status: "converting" } : f)))

      try {
        const { blob } = await convertSingleImage(item)
        const outputPreview = URL.createObjectURL(blob)

        const ext = targetFormat === "jpeg" ? "jpg" : targetFormat
        const nameWithoutExt = item.file.name.replace(/\.[^/.]+$/, "")
        const outputFileName = `${nameWithoutExt}_converted.${ext}`

        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "done",
                  outputBlob: blob,
                  outputPreview,
                  outputSize: blob.size,
                  outputFileName,
                }
              : f
          )
        )
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === item.id ? { ...f, status: "error", error: "Conversion failed" } : f
          )
        )
      }
    }

    setIsConverting(false)
  }

  const downloadFile = (item: ConvertedFile) => {
    if (!item.outputBlob || !item.outputFileName) return
    const link = document.createElement("a")
    link.href = URL.createObjectURL(item.outputBlob)
    link.download = item.outputFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadAll = () => {
    files.forEach((f) => {
      if (f.status === "done" && f.outputBlob) {
        downloadFile(f)
      }
    })
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".bmp", ".gif"] },
    disabled: isConverting,
  })

  const doneCount = files.filter((f) => f.status === "done").length

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
            : isConverting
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
              <FileType className={`h-9 w-9 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
            </div>
            <p className="text-xl font-semibold">
              {isDragActive ? "Drop images here" : "Select or Drop Images to Convert"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Convert JPG, PNG, WebP, BMP or GIF images to your preferred format
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="dark-glass-pill rounded-full bg-muted px-2.5 py-1 font-mono dark:bg-white/6">JPG</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2.5 py-1 font-mono dark:bg-white/6">PNG</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2.5 py-1 font-mono dark:bg-white/6">WebP</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2.5 py-1 font-mono dark:bg-white/6">GIF/BMP</span>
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

      {files.length > 0 && (
        <div className="space-y-6">
          {/* Conversion Options */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <Sliders className="h-4 w-4 text-primary" />
                <h3 className="font-semibold text-sm">Conversion Settings</h3>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Target Format */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Target Format</Label>
                  <Select value={targetFormat} onValueChange={(v) => setTargetFormat(v as OutputFormat)}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="png">PNG (Lossless & Transparent)</SelectItem>
                      <SelectItem value="jpeg">JPG / JPEG (Compact & Universal)</SelectItem>
                      <SelectItem value="webp">WebP (Modern & Lightweight)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Resize Mode */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Dimensions (Optional)</Label>
                  <Select value={resizeMode} onValueChange={(v) => setResizeMode(v as "original" | "custom")}>
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="original">Keep Original Dimensions</SelectItem>
                      <SelectItem value="custom">Custom Width & Height (px)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Custom Dimension Inputs */}
              {resizeMode === "custom" && (
                <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-border/40">
                  <div>
                    <Label className="text-xs text-muted-foreground">Width (px)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 1920"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Height (px)</Label>
                    <Input
                      type="number"
                      placeholder="e.g. 1080"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Files List */}
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Selected Images ({files.length})</h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clearAll} disabled={isConverting}>
                Clear All
              </Button>
              {doneCount > 0 && (
                <Button variant="outline" size="sm" onClick={downloadAll}>
                  <Download className="h-4 w-4 mr-1" />
                  Download All
                </Button>
              )}
            </div>
          </div>

          <div className="grid gap-3">
            {files.map((item) => (
              <Card key={item.id} className="dark-glass-panel overflow-hidden border-border/60">
                <CardContent className="p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted border border-border/50">
                      <Image
                        src={item.outputPreview || item.preview}
                        alt={item.file.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{item.file.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
                        <span>{formatFileSize(item.file.size)}</span>
                        <span>({item.originalWidth}x{item.originalHeight}px)</span>
                        {item.status === "done" && item.outputSize && (
                          <>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span className="font-semibold text-primary">
                              {formatFileSize(item.outputSize)}
                            </span>
                            <span className="uppercase text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                              {targetFormat}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    {item.status === "done" && (
                      <Button size="sm" variant="outline" onClick={() => downloadFile(item)}>
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFile(item.id)}
                      disabled={isConverting}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button
            onClick={handleConvert}
            disabled={isConverting || doneCount === files.length}
            className="w-full h-12 text-base font-semibold shadow-lg"
            size="lg"
          >
            {isConverting ? (
              <>
                <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                Converting Images...
              </>
            ) : doneCount === files.length ? (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5" />
                All Images Converted!
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Convert {files.length - doneCount} Image{files.length - doneCount > 1 ? "s" : ""} to {targetFormat.toUpperCase()}
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
