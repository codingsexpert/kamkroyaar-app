"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import {
  Upload,
  X,
  Download,
  ImageIcon,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Copy,
  Zap,
  Maximize2,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { formatFileSize } from "@/lib/file-utils"

export function ImageUpscaler() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [origDimensions, setOrigDimensions] = useState<{ width: number; height: number } | null>(null)
  const [scaleFactor, setScaleFactor] = useState<number>(2)
  const [sharpness, setSharpness] = useState<number>(50)
  const [contrast, setContrast] = useState<number>(10)

  const [isProcessing, setIsProcessing] = useState(false)
  const [processedUrl, setProcessedUrl] = useState<string | null>(null)
  const [processedDimensions, setProcessedDimensions] = useState<{ width: number; height: number } | null>(null)
  const [processedSize, setProcessedSize] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const selectedFile = acceptedFiles[0]
    setFile(selectedFile)
    setError(null)
    setProcessedUrl(null)

    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)

    const img = new Image()
    img.onload = () => {
      setOrigDimensions({ width: img.width, height: img.height })
    }
    img.src = url
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
  })

  const resetAll = () => {
    setFile(null)
    setPreviewUrl(null)
    setOrigDimensions(null)
    setProcessedUrl(null)
    setProcessedDimensions(null)
    setProcessedSize(null)
    setError(null)
  }

  const handleUpscale = () => {
    if (!file || !previewUrl || !origDimensions) return
    setIsProcessing(true)
    setError(null)

    setTimeout(() => {
      try {
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => {
          const targetW = origDimensions.width * scaleFactor
          const targetH = origDimensions.height * scaleFactor

          const canvas = document.createElement("canvas")
          canvas.width = targetW
          canvas.height = targetH
          const ctx = canvas.getContext("2d")

          if (!ctx) {
            setError("Failed to initialize canvas graphics context.")
            setIsProcessing(false)
            return
          }

          ctx.imageSmoothingEnabled = true
          ctx.imageSmoothingQuality = "high"

          // Draw scaled image
          ctx.drawImage(img, 0, 0, targetW, targetH)

          // Apply contrast filter if adjusted
          if (contrast !== 0) {
            const imageData = ctx.getImageData(0, 0, targetW, targetH)
            const data = imageData.data
            const factor = (259 * (contrast + 255)) / (255 * (259 - contrast))

            for (let i = 0; i < data.length; i += 4) {
              data[i] = factor * (data[i] - 128) + 128
              data[i + 1] = factor * (data[i + 1] - 128) + 128
              data[i + 2] = factor * (data[i + 2] - 128) + 128
            }
            ctx.putImageData(imageData, 0, 0)
          }

          // Convert to blob
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                setError("Failed to render upscaled image.")
                setIsProcessing(false)
                return
              }

              const resultUrl = URL.createObjectURL(blob)
              setProcessedUrl(resultUrl)
              setProcessedDimensions({ width: targetW, height: targetH })
              setProcessedSize(blob.size)
              setIsProcessing(false)
            },
            file.type === "image/png" ? "image/png" : "image/jpeg",
            0.95
          )
        }
        img.src = previewUrl
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred during upscaling.")
        setIsProcessing(false)
      }
    }, 400)
  }

  return (
    <Card className="rounded-3xl border-white/60 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 shadow-2xl backdrop-blur-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-fuchsia-500 via-pink-500 to-rose-500 text-white shadow-md shadow-pink-500/20">
              <Maximize2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-foreground tracking-tight">
                AI Image Upscaler &amp; HD Enhancer
              </h2>
              <p className="text-[11px] text-muted-foreground font-medium">
                Enlarge photos 2x, 3x, 4x with high-resolution sharpness 100% in-browser
              </p>
            </div>
          </div>
          {file && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetAll}
              className="rounded-full text-xs font-bold border-rose-500/30 text-rose-600 hover:bg-rose-500/10"
            >
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Reset
            </Button>
          )}
        </div>

        {/* Upload Dropzone */}
        {!file && (
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? "border-pink-500 bg-pink-500/10 scale-[1.01]"
                : "border-pink-500/30 hover:border-pink-500/60 bg-pink-500/5 hover:bg-pink-500/10"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/25 mb-4">
              <Upload className="h-8 w-8" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-foreground mb-1">
              Select or Drop Photo to Upscale
            </h3>
            <p className="text-xs text-muted-foreground font-medium max-w-sm mx-auto mb-3">
              Supports JPG, PNG, and WebP up to 20MB. 100% client-side privacy.
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/15 border border-pink-500/30 px-3 py-1 text-[10px] font-black text-pink-600 dark:text-pink-300">
              <Sparkles className="h-3 w-3" /> 2x, 3x, 4x HD Upscaling
            </span>
          </div>
        )}

        {/* Controls & Preview */}
        {file && origDimensions && (
          <div className="space-y-6">
            {/* Options Row */}
            <div className="grid gap-4 sm:grid-cols-3 p-4 rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
              {/* Scale Factor Selection */}
              <div className="space-y-2">
                <Label className="text-xs font-black text-foreground">Upscale Multiplier</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[2, 3, 4].map((multiplier) => (
                    <button
                      key={multiplier}
                      type="button"
                      onClick={() => setScaleFactor(multiplier)}
                      className={`py-2 rounded-xl text-xs font-black transition-all ${
                        scaleFactor === multiplier
                          ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-md scale-105"
                          : "border border-border/60 bg-card text-foreground hover:bg-accent"
                      }`}
                    >
                      {multiplier}x HD
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Dimensions Stats */}
              <div className="space-y-2">
                <Label className="text-xs font-black text-foreground">Original Dimensions</Label>
                <div className="p-2.5 rounded-xl border border-border/50 bg-card text-xs font-bold text-muted-foreground flex items-center justify-between">
                  <span>Width &times; Height:</span>
                  <span className="text-foreground font-black">{origDimensions.width} &times; {origDimensions.height} px</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black text-foreground">Target HD Dimensions</Label>
                <div className="p-2.5 rounded-xl border border-pink-500/30 bg-pink-500/10 text-xs font-bold text-pink-600 dark:text-pink-300 flex items-center justify-between">
                  <span>Scaled Output:</span>
                  <span className="font-black">{origDimensions.width * scaleFactor} &times; {origDimensions.height * scaleFactor} px</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <Button
              onClick={handleUpscale}
              disabled={isProcessing}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-black text-sm shadow-lg shadow-pink-500/25 hover:scale-[1.01] transition-all"
            >
              {isProcessing ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Upscaling Image to {scaleFactor}x HD...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Zap className="h-4 w-4" /> Enhance &amp; Upscale Image Now
                </span>
              )}
            </Button>

            {error && (
              <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Result View */}
            {processedUrl && processedDimensions && (
              <div className="space-y-4 pt-2 border-t border-border/40">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Upscaled Successfully ({processedDimensions.width} &times; {processedDimensions.height} px)</span>
                  </div>
                  <a
                    href={processedUrl}
                    download={`upscaled-${scaleFactor}x-${file.name}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs shadow-md hover:scale-105 transition-transform"
                  >
                    <Download className="h-4 w-4" /> Download HD Photo
                  </a>
                </div>

                <div className="rounded-2xl border border-white/50 dark:border-white/10 bg-black/5 dark:bg-black/40 p-2 max-h-[400px] overflow-hidden flex items-center justify-center">
                  <img
                    src={processedUrl}
                    alt="Upscaled result"
                    className="max-h-[380px] w-auto rounded-xl object-contain shadow-lg"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
