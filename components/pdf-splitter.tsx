"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument } from "pdf-lib"
import {
  Upload,
  X,
  Download,
  FileText,
  Scissors,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  CheckSquare,
  Square,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatFileSize } from "@/lib/file-utils"

interface LoadedPdf {
  file: File
  pageCount: number
  pdfDoc: PDFDocument
}

export function PdfSplitter() {
  const [loadedPdf, setLoadedPdf] = useState<LoadedPdf | null>(null)
  const [selectedPages, setSelectedPages] = useState<number[]>([])
  const [rangeInput, setRangeInput] = useState<string>("")
  const [isReading, setIsReading] = useState(false)
  const [isSplitting, setIsSplitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)
  const [extractedCount, setExtractedCount] = useState<number>(0)

  const parseRangeString = (rangeStr: string, totalPages: number): number[] => {
    const pages = new Set<number>()
    const parts = rangeStr.split(",")

    for (const part of parts) {
      const trimmed = part.trim()
      if (!trimmed) continue

      if (trimmed.includes("-")) {
        const [startStr, endStr] = trimmed.split("-")
        const start = parseInt(startStr, 10)
        const end = parseInt(endStr, 10)

        if (!isNaN(start) && !isNaN(end) && start > 0 && end >= start) {
          for (let p = start; p <= Math.min(end, totalPages); p++) {
            pages.add(p)
          }
        }
      } else {
        const p = parseInt(trimmed, 10)
        if (!isNaN(p) && p >= 1 && p <= totalPages) {
          pages.add(p)
        }
      }
    }

    return Array.from(pages).sort((a, b) => a - b)
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file up to 50MB.")
      return
    }

    const file = acceptedFiles[0]
    setIsReading(true)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
      const pageCount = pdfDoc.getPageCount()

      setLoadedPdf({ file, pageCount, pdfDoc })
      // Select all pages by default
      const allPages = Array.from({ length: pageCount }, (_, i) => i + 1)
      setSelectedPages(allPages)
      setRangeInput(`1-${pageCount}`)
    } catch {
      setError("Failed to read PDF document. The file may be corrupted or password-protected.")
      setLoadedPdf(null)
    } finally {
      setIsReading(false)
    }
  }, [])

  const togglePage = (pageNumber: number) => {
    setOutputUrl(null)
    setSelectedPages((prev) => {
      let updated: number[]
      if (prev.includes(pageNumber)) {
        updated = prev.filter((p) => p !== pageNumber)
      } else {
        updated = [...prev, pageNumber].sort((a, b) => a - b)
      }

      setRangeInput(updated.join(", "))
      return updated
    })
  }

  const selectAll = () => {
    if (!loadedPdf) return
    setOutputUrl(null)
    const allPages = Array.from({ length: loadedPdf.pageCount }, (_, i) => i + 1)
    setSelectedPages(allPages)
    setRangeInput(`1-${loadedPdf.pageCount}`)
  }

  const deselectAll = () => {
    setOutputUrl(null)
    setSelectedPages([])
    setRangeInput("")
  }

  const handleRangeInputChange = (value: string) => {
    setRangeInput(value)
    setOutputUrl(null)
    if (loadedPdf) {
      const parsed = parseRangeString(value, loadedPdf.pageCount)
      setSelectedPages(parsed)
    }
  }

  const handleExtractPages = async () => {
    if (!loadedPdf || selectedPages.length === 0) {
      setError("Please select at least 1 page to extract.")
      return
    }

    setIsSplitting(true)
    setError(null)

    try {
      const newPdf = await PDFDocument.create()
      // Page indices are 0-indexed in pdf-lib
      const pageIndices = selectedPages.map((p) => p - 1)

      const copiedPages = await newPdf.copyPages(loadedPdf.pdfDoc, pageIndices)
      copiedPages.forEach((page) => newPdf.addPage(page))

      const pdfBytes = await newPdf.save()
      const blob = new Blob([pdfBytes], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const baseName = loadedPdf.file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_pages_${selectedPages.join("_")}.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
      setExtractedCount(selectedPages.length)
    } catch {
      setError("An error occurred while splitting the PDF.")
    } finally {
      setIsSplitting(false)
    }
  }

  const downloadExtractedPdf = () => {
    if (!outputUrl) return
    const link = document.createElement("a")
    link.href = outputUrl
    link.download = outputFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const reset = () => {
    setLoadedPdf(null)
    setSelectedPages([])
    setRangeInput("")
    setOutputUrl(null)
    setError(null)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: isReading || isSplitting,
  })

  return (
    <div className="space-y-6">
      {!loadedPdf ? (
        <Card
          className={`border-2 border-dashed transition-all duration-300 ${
            isDragActive
              ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
              : isReading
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
                <Scissors className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
              </div>
              <p className="text-xl font-semibold">
                {isDragActive ? "Drop PDF file here" : "Select or Drop PDF File to Split"}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Extract specific pages or ranges from your PDF document easily
              </p>
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                  PDF Documents Only
                </span>
                <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                  Up to 50MB
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Loaded File Info Banner */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                  <FileText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{loadedPdf.file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatFileSize(loadedPdf.file.size)} • <span className="font-medium text-foreground">{loadedPdf.pageCount} Total Pages</span>
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>
                Change File
              </Button>
            </CardContent>
          </Card>

          {/* Page Selection Controls */}
          <Card className="dark-glass-panel border-border/70 bg-card/85">
            <CardContent className="p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-border/40 pb-3">
                <h3 className="font-semibold text-sm">Select Pages to Extract</h3>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={selectAll} className="text-xs">
                    Select All
                  </Button>
                  <Button variant="ghost" size="sm" onClick={deselectAll} className="text-xs">
                    Clear Selection
                  </Button>
                </div>
              </div>

              {/* Range Input */}
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Custom page numbers / ranges (e.g. 1, 3-5, 7):
                </Label>
                <Input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => handleRangeInputChange(e.target.value)}
                  placeholder="e.g. 1-3, 5"
                />
              </div>

              {/* Interactive Page Grid */}
              <div className="space-y-2 pt-2">
                <Label className="text-xs text-muted-foreground">
                  Click pages to toggle selection ({selectedPages.length} selected):
                </Label>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 max-h-[260px] overflow-y-auto p-1 border rounded-lg bg-muted/20">
                  {Array.from({ length: loadedPdf.pageCount }, (_, i) => i + 1).map((pageNum) => {
                    const isSelected = selectedPages.includes(pageNum)
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => togglePage(pageNum)}
                        className={`p-3 rounded-lg border flex flex-col items-center justify-center transition-all ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-sm ring-1 ring-primary/40"
                            : "border-border/60 bg-card text-muted-foreground hover:border-primary/40"
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 mb-1 text-primary" />
                        ) : (
                          <Square className="h-4 w-4 mb-1 text-muted-foreground/60" />
                        )}
                        <span className="text-xs">Page {pageNum}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Button */}
          {!outputUrl ? (
            <Button
              onClick={handleExtractPages}
              disabled={isSplitting || selectedPages.length === 0}
              className="w-full h-12 text-base font-semibold shadow-lg"
              size="lg"
            >
              {isSplitting ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Extracting Selected Pages...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Extract {selectedPages.length} Selected Page{selectedPages.length > 1 ? "s" : ""}
                </>
              )}
            </Button>
          ) : (
            <Card className="border-primary/40 bg-primary/5 p-6 text-center space-y-4 animate-fade-in-up">
              <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="h-8 w-8 animate-success-pop" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">PDF Pages Successfully Extracted!</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Extracted {extractedCount} pages • Size: {formatFileSize(outputSize)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button onClick={downloadExtractedPdf} className="w-full sm:w-auto h-11 px-6 font-medium gap-2">
                  <Download className="h-5 w-5" />
                  Download Extracted PDF
                </Button>
                <Button variant="outline" onClick={() => setOutputUrl(null)} className="w-full sm:w-auto h-11 px-6">
                  Extract Other Pages
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
