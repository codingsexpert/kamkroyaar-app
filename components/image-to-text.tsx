"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import {
  Upload,
  FileText,
  Copy,
  Check,
  Download,
  Sparkles,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  ScanText,
  Languages,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { formatFileSize } from "@/lib/file-utils"

const ocrLanguages = [
  { id: "eng", name: "English" },
  { id: "hin", name: "Hindi (हिंदी)" },
  { id: "eng+hin", name: "English + Hindi (Mixed)" },
  { id: "spa", name: "Spanish (Español)" },
  { id: "fra", name: "French (Français)" },
  { id: "deu", name: "German (Deutsch)" },
]

export function ImageToText() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedLang, setSelectedLang] = useState<string>("eng")

  const [isExtracting, setIsExtracting] = useState(false)
  const [progressPercent, setProgressPercent] = useState<number>(0)
  const [progressStatus, setProgressStatus] = useState<string>("")

  const [extractedText, setExtractedText] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const selectedFile = acceptedFiles[0]
    setFile(selectedFile)
    setError(null)
    setExtractedText(null)
    const url = URL.createObjectURL(selectedFile)
    setPreviewUrl(url)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isExtracting,
  })

  const resetAll = () => {
    setFile(null)
    setPreviewUrl(null)
    setExtractedText(null)
    setError(null)
    setCopied(false)
    setProgressPercent(0)
    setProgressStatus("")
  }

  // 100% Safari & Mobile Webkit Compliant Canvas Tesseract OCR Engine
  const handleExtractText = async () => {
    if (!file) return
    setIsExtracting(true)
    setError(null)
    setExtractedText(null)
    setProgressPercent(10)
    setProgressStatus("Initializing OCR Engine...")

    try {
      const Tesseract = await import("tesseract.js")

      // 1. Decode image into local same-origin canvas
      const img = new window.Image()
      const url = URL.createObjectURL(file)
      img.src = url

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = (e) => reject(e)
      })

      const canvas = document.createElement("canvas")
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) throw new Error("Canvas context creation failed")
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)

      // 2. Perform OCR with workerBlobURL: false to prevent Safari SecurityError
      const result = await Tesseract.recognize(
        canvas,
        selectedLang,
        {
          workerBlobURL: false,
          logger: (m: any) => {
            if (m.status === "loading tesseract core" || m.status === "initializing tesseract") {
              setProgressStatus("Loading OCR Models...")
              setProgressPercent(25)
            } else if (m.status === "loading language traineddata") {
              setProgressStatus(`Downloading ${selectedLang} language data...`)
              setProgressPercent(45)
            } else if (m.status === "initializing api") {
              setProgressStatus("Preparing Recognition...")
              setProgressPercent(60)
            } else if (m.status === "recognizing text") {
              const p = Math.round(60 + (m.progress || 0) * 35)
              setProgressStatus(`Scanning & Recognizing Text (${Math.round((m.progress || 0) * 100)}%)...`)
              setProgressPercent(p)
            }
          },
        }
      )

      const text = result?.data?.text

      setProgressPercent(100)
      setProgressStatus("Extraction Complete!")

      if (!text || text.trim().length === 0) {
        setError("No readable text could be recognized in this image. Please upload a clearer document or screenshot.")
      } else {
        setExtractedText(text.trim())
      }
    } catch (err: any) {
      console.error("Tesseract OCR error:", err)
      setError(err?.message || "Failed to extract text. Please ensure the image is clear and try again.")
    } finally {
      setIsExtracting(false)
    }
  }

  const copyText = () => {
    if (!extractedText) return
    navigator.clipboard.writeText(extractedText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadText = () => {
    if (!extractedText || !file) return
    const blob = new Blob([extractedText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `extracted-${file.name.replace(/\.[^/.]+$/, "")}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="rounded-3xl border-white/60 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 shadow-2xl backdrop-blur-2xl overflow-hidden">
      <CardContent className="p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-500 to-indigo-500 text-white shadow-md shadow-cyan-500/20">
              <ScanText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-foreground tracking-tight">
                OCR Image to Text Extractor
              </h2>
              <p className="text-[11px] text-muted-foreground font-medium">
                100% In-Browser Tesseract OCR • Safari/iPhone Safe • Extract text from photos &amp; scans
              </p>
            </div>
          </div>
          {file && (
            <Button
              variant="outline"
              size="sm"
              onClick={resetAll}
              disabled={isExtracting}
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
                ? "border-cyan-500 bg-cyan-500/10 scale-[1.01]"
                : "border-cyan-500/30 hover:border-cyan-500/60 bg-cyan-500/5 hover:bg-cyan-500/10"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 text-white shadow-lg shadow-cyan-500/25 mb-4">
              <Upload className="h-8 w-8" />
            </div>
            <h3 className="text-base sm:text-lg font-black text-foreground mb-1">
              Select or Drop Photo / Document Screenshot
            </h3>
            <p className="text-xs text-muted-foreground font-medium max-w-sm mx-auto mb-3">
              Supports JPG, PNG, and WebP images. Real Tesseract OCR text recognition.
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-[10px] font-black text-cyan-600 dark:text-cyan-300">
              <Sparkles className="h-3 w-3" /> Real In-Browser OCR Recognition
            </span>
          </div>
        )}

        {/* Preview & Action */}
        {file && previewUrl && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl border border-white/50 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selected document"
                className="h-28 w-auto rounded-xl object-contain shadow-sm border border-border/50"
              />
              <div className="space-y-2 flex-1 text-center sm:text-left min-w-0">
                <div>
                  <div className="text-xs font-bold text-foreground truncate">{file.name}</div>
                  <div className="text-[11px] text-muted-foreground font-medium">
                    {file.type} • {formatFileSize(file.size)}
                  </div>
                </div>

                {/* Language Selector */}
                <div className="space-y-1">
                  <Label className="text-[11px] font-bold flex items-center gap-1">
                    <Languages className="h-3.5 w-3.5 text-cyan-500" />
                    OCR Recognition Language
                  </Label>
                  <Select
                    value={selectedLang}
                    onValueChange={(val) => setSelectedLang(val)}
                    disabled={isExtracting}
                  >
                    <SelectTrigger className="h-8 text-xs font-bold w-full sm:w-60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ocrLanguages.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* OCR Live Progress Bar */}
            {isExtracting && (
              <div className="space-y-2 p-4 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 animate-fade-in">
                <div className="flex items-center justify-between text-xs font-bold text-cyan-600 dark:text-cyan-400">
                  <span className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    {progressStatus}
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} className="h-2 bg-cyan-500/20" />
              </div>
            )}

            <Button
              onClick={handleExtractText}
              disabled={isExtracting}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-black text-sm shadow-lg shadow-cyan-500/25 hover:scale-[1.01] transition-all"
            >
              {isExtracting ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 animate-spin" /> Extracting Text via Tesseract OCR...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <ScanText className="h-4 w-4" /> Extract Text From Image Now
                </span>
              )}
            </Button>

            {error && (
              <div className="p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Extracted Text Box */}
            {extractedText && (
              <div className="space-y-3 pt-2 border-t border-border/40 animate-fade-in">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Real Text Extracted Successfully ({extractedText.length} characters)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyText}
                      className="rounded-xl text-xs font-bold border-cyan-500/30 text-cyan-600 hover:bg-cyan-500/10"
                    >
                      {copied ? <Check className="mr-1 h-3.5 w-3.5 text-emerald-500" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
                      {copied ? "Copied!" : "Copy Text"}
                    </Button>
                    <Button
                      size="sm"
                      onClick={downloadText}
                      className="rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-xs"
                    >
                      <Download className="mr-1 h-3.5 w-3.5" /> Download .TXT
                    </Button>
                  </div>
                </div>

                <textarea
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  rows={8}
                  className="w-full p-4 rounded-2xl border border-white/50 dark:border-white/10 bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-inner resize-y"
                  placeholder="Extracted text will appear here..."
                />
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
