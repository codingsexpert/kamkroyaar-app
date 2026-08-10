"use client"

import Image from "next/image"
import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import imageCompression from "browser-image-compression"
import { Upload, X, Download, CheckCircle2, AlertCircle, ArrowRight, Target, Sparkles } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { formatFileSize } from "@/lib/file-utils"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const IMAGE_REQUEST_TIMEOUT_MS = 12 * 1000
const ACCEPTED_IMAGE_TYPES = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
}

type CompressionStatus = "idle" | "compressing" | "done" | "error"
type QualityPreset = "low" | "medium" | "high"
type SizeUnit = "KB" | "MB"
type CompressionMode = "quality" | "targetSize"

interface ImageFile {
  file: File
  preview: string
  id: string
  status: CompressionStatus
  compressedFile?: File
  compressedPreview?: string
  compressedFileName?: string
  progress: number
  error?: string
}

const qualityPresets: Record<QualityPreset, { quality: number; label: string; description: string }> = {
  low: { quality: 0.4, label: "Low", description: "Maximum compression" },
  medium: { quality: 0.6, label: "Medium", description: "Balanced" },
  high: { quality: 0.8, label: "High", description: "Best quality" },
}

const sizePresets = [
  { value: 100, unit: "KB", label: "100 KB" },
  { value: 200, unit: "KB", label: "200 KB" },
  { value: 500, unit: "KB", label: "500 KB" },
  { value: 1, unit: "MB", label: "1 MB" },
  { value: 2, unit: "MB", label: "2 MB" },
  { value: 5, unit: "MB", label: "5 MB" },
]

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export function ImageCompressor() {
  const [files, setFiles] = useState<ImageFile[]>([])
  const [error, setError] = useState<string | null>(null)
  const [qualityPreset, setQualityPreset] = useState<QualityPreset>("medium")
  const [customQuality, setCustomQuality] = useState(60)
  const [useCustomQuality, setUseCustomQuality] = useState(false)
  const [isCompressing, setIsCompressing] = useState(false)
  
  // Target size states
  const [compressionMode, setCompressionMode] = useState<CompressionMode>("targetSize")
  const [targetSize, setTargetSize] = useState<number>(500)
  const [targetSizeInput, setTargetSizeInput] = useState("500")
  const [targetUnit, setTargetUnit] = useState<SizeUnit>("KB")

  const resetProcessedFiles = useCallback(() => {
    if (isCompressing) return

    setFiles((prev) =>
      prev.map((file) => {
        if (file.compressedPreview) {
          URL.revokeObjectURL(file.compressedPreview)
        }

        return {
          ...file,
          status: "idle",
          progress: 0,
          error: undefined,
          compressedFile: undefined,
          compressedPreview: undefined,
          compressedFileName: undefined,
        }
      })
    )
  }, [isCompressing])

  const getTargetSizeInMB = (): number => {
    if (targetUnit === "KB") {
      return targetSize / 1024
    }
    return targetSize
  }

  const getTargetSizeInBytes = (): number => {
    return Math.round(getTargetSizeInMB() * 1024 * 1024)
  }

  const startServerProgress = (fileId: string) => {
    return window.setInterval(() => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.id !== fileId || f.status !== "compressing") {
            return f
          }

          return {
            ...f,
            progress: f.progress >= 88 ? f.progress : Math.min(f.progress + 6, 88),
          }
        })
      )
    }, 220)
  }

  const compressImageViaApi = async (file: File, targetBytes: number): Promise<File> => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("targetBytes", String(targetBytes))
    const abortController = new AbortController()
    const timeoutId = window.setTimeout(() => abortController.abort(), IMAGE_REQUEST_TIMEOUT_MS)

    try {
      const response = await fetch("/api/compress/image", {
        method: "POST",
        body: formData,
        signal: abortController.signal,
      })

      if (!response.ok) {
        throw new Error("Native compression failed")
      }

      const blob = await response.blob()
      const fileName =
        response.headers.get("x-output-filename") ?? `${file.name.replace(/\.[^/.]+$/, "")}_compressed.jpg`

      return new File([blob], fileName, {
        type: blob.type || "image/jpeg",
      })
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  const compressImageNearTarget = async (
    file: File,
    targetBytes: number,
    onProgress: (progress: number) => void
  ): Promise<File> => {
    if (file.size <= targetBytes) {
      return file
    }

    let bestFile: File | null = null
    let bestScore = Number.POSITIVE_INFINITY
    const imageBitmap = await createImageBitmap(file)
    const maxDimension = Math.max(imageBitmap.width, imageBitmap.height)
    imageBitmap.close()

    const sizeRatio = clamp(targetBytes / file.size, 0.08, 1)
    const baseScale = clamp(Math.sqrt(sizeRatio) * 0.88, 0.16, 1)
    const scaleCandidates = Array.from(
      new Set([baseScale, clamp(baseScale * 0.64, 0.12, 1)].map((value) => Number(value.toFixed(2))))
    ).sort((a, b) => b - a)
    const totalAttempts = scaleCandidates.length

    for (let scaleIndex = 0; scaleIndex < scaleCandidates.length; scaleIndex++) {
      const scale = scaleCandidates[scaleIndex]
      const targetMaxDimension = Math.max(320, Math.round(maxDimension * scale))
      const quality = Number(
        clamp(0.72 * Math.sqrt(sizeRatio) + 0.08 - scaleIndex * 0.22, 0.08, 0.78).toFixed(2)
      )

      const result = await imageCompression(file, {
        maxSizeMB: Math.max(targetBytes / (1024 * 1024), 0.05),
        maxWidthOrHeight: targetMaxDimension,
        useWebWorker: true,
        initialQuality: quality,
        alwaysKeepResolution: scale >= 0.99,
        maxIteration: 2,
        onProgress: (progress: number) => {
          const stepProgress = ((scaleIndex + progress / 100) / totalAttempts) * 100
          onProgress(stepProgress)
        },
      })

      const overshoot = result.size - targetBytes
      const score = overshoot > 0 ? overshoot * 1.4 : Math.abs(overshoot) * 4

      if (score < bestScore) {
        bestFile = result
        bestScore = score
      }

      if (result.size <= targetBytes && result.size >= targetBytes * 0.985) {
        return result
      }
    }

    return bestFile ?? file
  }

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)

    if (rejectedFiles.length > 0) {
      setError("Some files could not be added. Only JPEG, PNG, and WebP files up to 10MB are supported.")
      return
    }

    if (files.length + acceptedFiles.length > 10) {
      setError("You can compress up to 10 images at a time.")
      return
    }

    const newFiles: ImageFile[] = acceptedFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      status: "idle",
      progress: 0,
    }))

    setFiles((prev) => [...prev, ...newFiles])
  }, [files.length])

  const removeFile = (id: string) => {
    setFiles((prev) => {
      const fileToRemove = prev.find((f) => f.id === id)
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview)
        if (fileToRemove.compressedPreview) {
          URL.revokeObjectURL(fileToRemove.compressedPreview)
        }
      }
      return prev.filter((f) => f.id !== id)
    })
  }

  const clearAll = () => {
    files.forEach((f) => {
      URL.revokeObjectURL(f.preview)
      if (f.compressedPreview) {
        URL.revokeObjectURL(f.compressedPreview)
      }
    })
    setFiles([])
    setError(null)
  }

  const compressImages = async () => {
    if (files.length === 0) return

    setIsCompressing(true)

    for (let i = 0; i < files.length; i++) {
      const fileData = files[i]
      if (fileData.status === "done") continue

      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileData.id ? { ...f, status: "compressing", progress: 10 } : f
        )
      )

      try {
        let options: Parameters<typeof imageCompression>[1]

        if (compressionMode === "targetSize") {
          const targetBytes = getTargetSizeInBytes()
          let compressedFile: File

          setFiles((prev) =>
            prev.map((f) => (f.id === fileData.id ? { ...f, progress: 20 } : f))
          )
          const serverProgress = startServerProgress(fileData.id)

          try {
            compressedFile = await compressImageViaApi(fileData.file, targetBytes)
            window.clearInterval(serverProgress)
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileData.id ? { ...f, progress: 90, compressedFileName: compressedFile.name } : f
              )
            )
          } catch {
            window.clearInterval(serverProgress)
            compressedFile = await compressImageNearTarget(fileData.file, targetBytes, (progress) => {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === fileData.id ? { ...f, progress: Math.min(Math.round(progress), 95) } : f
                )
              )
            })
          }

          const compressedPreview = URL.createObjectURL(compressedFile)

          setFiles((prev) =>
            prev.map((f) =>
              f.id === fileData.id
                ? {
                    ...f,
                    status: "done",
                    progress: 100,
                    compressedFile,
                    compressedPreview,
                    compressedFileName: compressedFile.name,
                  }
                : f
            )
          )
          continue
        } else {
          // Quality mode
          const quality = useCustomQuality ? customQuality / 100 : qualityPresets[qualityPreset].quality
          options = {
            maxSizeMB: 10,
            maxWidthOrHeight: 4096,
            useWebWorker: true,
            initialQuality: quality,
            onProgress: (progress: number) => {
              setFiles((prev) =>
                prev.map((f) =>
                  f.id === fileData.id ? { ...f, progress: Math.min(progress, 95) } : f
                )
              )
            },
          }
        }

        const compressedFile = await imageCompression(fileData.file, options)
        const compressedPreview = URL.createObjectURL(compressedFile)

        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileData.id
              ? {
                  ...f,
                  status: "done",
                  progress: 100,
                  compressedFile,
                  compressedPreview,
                }
              : f
          )
        )
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileData.id
              ? {
                  ...f,
                  status: "error",
                  progress: 0,
                  error: "Compression failed. Please try again.",
                }
              : f
          )
        )
      }
    }

    setIsCompressing(false)
  }

  const downloadFile = (fileData: ImageFile) => {
    if (!fileData.compressedFile) return

    const downloadUrl = URL.createObjectURL(fileData.compressedFile)
    const link = document.createElement("a")
    link.href = downloadUrl
    link.download = fileData.compressedFileName ?? fileData.compressedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(downloadUrl)
  }

  const downloadAll = () => {
    files.forEach((fileData) => {
      if (fileData.status === "done" && fileData.compressedFile) {
        downloadFile(fileData)
      }
    })
  }

  const applyPreset = (preset: typeof sizePresets[0]) => {
    resetProcessedFiles()
    setTargetSize(preset.value)
    setTargetSizeInput(String(preset.value))
    setTargetUnit(preset.unit as SizeUnit)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_IMAGE_TYPES,
    maxSize: MAX_FILE_SIZE,
    maxFiles: 10,
    disabled: isCompressing,
  })

  const completedCount = files.filter((f) => f.status === "done").length
  const totalSavedBytes = files.reduce((acc, f) => {
    if (f.status === "done" && f.compressedFile) {
      return acc + (f.file.size - f.compressedFile.size)
    }
    return acc
  }, 0)

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
            : isCompressing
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
              <Upload className={`h-8 w-8 transition-colors ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
            </div>
            <p className="text-lg font-medium">
              {isDragActive ? "Drop your files here" : "Drop your images here"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">or click to browse</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">JPEG</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">PNG</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">WebP</span>
              <span className="dark-glass-pill rounded-full bg-muted px-2 py-1 dark:bg-white/6">Max 10MB</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* File List & Options */}
      {files.length > 0 && (
        <div className="space-y-6">
          {/* Compression Mode Toggle */}
          <Card className="dark-glass-panel border-border/70 bg-card/85 shadow-[0_22px_60px_-42px_rgba(22,34,24,0.22)]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <Label htmlFor="target-mode" className="font-medium">Target Size Mode</Label>
                </div>
                <Switch
                  id="target-mode"
                  checked={compressionMode === "targetSize"}
                  onCheckedChange={(checked) => {
                    resetProcessedFiles()
                    setCompressionMode(checked ? "targetSize" : "quality")
                  }}
                />
              </div>

              {compressionMode === "targetSize" ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Set a size goal and download the closest result without sending files to a third-party server.
                  </p>
                  
                  {/* Custom Size Input */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-muted-foreground">
                      Custom target size - type your own number
                    </Label>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <Input
                        type="number"
                        value={targetSizeInput}
                        placeholder={targetUnit === "KB" ? "Example: 500" : "Example: 2"}
                        aria-label="Enter custom image target size"
                        onChange={(e) => {
                          resetProcessedFiles()
                          setTargetSizeInput(e.target.value)
                          const parsedValue = parseInt(e.target.value, 10)
                          if (!Number.isNaN(parsedValue) && parsedValue > 0) {
                            setTargetSize(parsedValue)
                          }
                        }}
                        onBlur={() => {
                          const parsedValue = Math.max(1, parseInt(targetSizeInput, 10) || 1)
                          setTargetSize(parsedValue)
                          setTargetSizeInput(String(parsedValue))
                        }}
                        className="flex-1"
                        min={1}
                        max={targetUnit === "KB" ? 10240 : 10}
                      />
                      <Select
                        value={targetUnit}
                        onValueChange={(v) => {
                          resetProcessedFiles()
                          const parsedValue = Math.max(1, parseInt(targetSizeInput, 10) || 1)
                          setTargetSize(parsedValue)
                          setTargetSizeInput(String(parsedValue))
                          setTargetUnit(v as SizeUnit)
                        }}
                      >
                        <SelectTrigger className="w-full sm:w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="KB">KB</SelectItem>
                          <SelectItem value="MB">MB</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter the size you want, then choose KB or MB. Example: type 500 with KB, or 2 with MB.
                    </p>
                  </div>

                  {/* Quick Presets */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Quick presets:</Label>
                    <div className="flex flex-wrap gap-2">
                      {sizePresets.map((preset) => (
                        <Button
                          key={preset.label}
                          variant="outline"
                          size="sm"
                          onClick={() => applyPreset(preset)}
                          className={
                            targetSize === preset.value && targetUnit === preset.unit
                              ? "border-primary bg-primary/5"
                              : ""
                          }
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm text-muted-foreground">Quality-based compression</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        resetProcessedFiles()
                        setUseCustomQuality(!useCustomQuality)
                      }}
                    >
                      {useCustomQuality ? "Use Presets" : "Custom"}
                    </Button>
                  </div>

                  {useCustomQuality ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Quality: {customQuality}%</Label>
                      </div>
                      <Slider
                        value={[customQuality]}
                        onValueChange={(value) => {
                          resetProcessedFiles()
                          setCustomQuality(value[0])
                        }}
                        min={10}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Smaller file</span>
                        <span>Better quality</span>
                      </div>
                    </div>
                  ) : (
                    <RadioGroup
                      value={qualityPreset}
                      onValueChange={(value) => {
                        resetProcessedFiles()
                        setQualityPreset(value as QualityPreset)
                      }}
                      className="grid grid-cols-3 gap-3"
                    >
                      {(Object.entries(qualityPresets) as [QualityPreset, typeof qualityPresets.low][]).map(
                        ([key, preset]) => (
                          <div key={key}>
                            <RadioGroupItem value={key} id={key} className="peer sr-only" />
                            <Label
                              htmlFor={key}
                              className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer"
                            >
                              <span className="font-medium">{preset.label}</span>
                              <span className="text-xs text-muted-foreground mt-1">{Math.round(preset.quality * 100)}%</span>
                            </Label>
                          </div>
                        )
                      )}
                    </RadioGroup>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* File Header */}
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Files ({files.length}/10)</h3>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={clearAll} disabled={isCompressing}>
                Clear All
              </Button>
              {completedCount > 0 && (
                <Button variant="outline" size="sm" onClick={downloadAll}>
                  <Download className="h-4 w-4 mr-1" />
                  Download All
                </Button>
              )}
            </div>
          </div>

          {/* Files Grid */}
          <div className="grid gap-3">
            {files.map((fileData) => (
              <Card key={fileData.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {/* Preview */}
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={fileData.compressedPreview || fileData.preview}
                        alt={fileData.file.name}
                        fill
                        unoptimized
                        sizes="80px"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{fileData.file.name}</p>
                      
                      {/* Size Comparison */}
                      <div className="mt-1 flex items-center gap-2 text-sm flex-wrap">
                        <span className="text-muted-foreground">{formatFileSize(fileData.file.size)}</span>
                        {fileData.status === "done" && fileData.compressedFile && (
                          <>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                            <span className="font-medium text-primary">
                              {formatFileSize(fileData.compressedFile.size)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ({Math.round((1 - fileData.compressedFile.size / fileData.file.size) * 100)}% saved)
                            </span>
                          </>
                        )}
                      </div>

                      {/* Progress Bar */}
                      {fileData.status === "compressing" && (
                        <div className="mt-2 animate-fade-in-up">
                          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full progress-gradient animate-progress-stripe transition-all duration-300 ease-out"
                              style={{ width: `${fileData.progress}%` }}
                            />
                          </div>
                          <p className="mt-1.5 text-xs text-muted-foreground flex items-center gap-1">
                            <Sparkles className="h-3 w-3 animate-pulse text-primary" />
                            {fileData.progress < 30 
                              ? "Starting..." 
                              : fileData.progress < 60 
                              ? "Compressing..." 
                              : fileData.progress < 90 
                              ? "Almost done..." 
                              : "Finishing up..."}
                            <span className="ml-auto font-mono font-medium text-primary">{fileData.progress}%</span>
                          </p>
                        </div>
                      )}

                      {/* Status */}
                      {fileData.status === "done" && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-primary animate-fade-in-up">
                          <CheckCircle2 className="h-4 w-4 animate-success-pop" />
                          <span className="font-medium">Done!</span>
                        </div>
                      )}

                      {fileData.status === "error" && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-destructive">
                          <AlertCircle className="h-3 w-3" />
                          <span>{fileData.error}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {fileData.status === "done" && (
                        <Button size="sm" variant="outline" onClick={() => downloadFile(fileData)}>
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeFile(fileData.id)}
                        disabled={isCompressing && fileData.status === "compressing"}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Compress Button */}
          <Button
            onClick={compressImages}
            disabled={isCompressing || files.every((f) => f.status === "done")}
            className="w-full h-12 text-lg"
            size="lg"
          >
            {isCompressing
              ? "Compressing..."
              : completedCount === files.length
              ? "All Done!"
              : compressionMode === "targetSize"
              ? `Compress to ${targetSize} ${targetUnit}`
              : `Compress ${files.length - completedCount} Image${files.length - completedCount > 1 ? "s" : ""}`}
          </Button>

          {/* Summary */}
          {completedCount > 0 && totalSavedBytes > 0 && (
            <div className="rounded-lg bg-primary/10 p-4 text-center">
              <p className="text-sm font-medium text-primary">
                Total saved: {formatFileSize(totalSavedBytes)}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
