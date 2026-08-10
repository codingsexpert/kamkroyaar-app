"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { PDFDocument } from "pdf-lib"
import {
  Upload,
  X,
  Download,
  FileText,
  ArrowUp,
  ArrowDown,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/lib/file-utils"

interface PdfItem {
  id: string
  file: File
  pageCount: number
  size: number
  status: "idle" | "reading" | "ready" | "error"
  error?: string
}

export function PdfMerger() {
  const [pdfFiles, setPdfFiles] = useState<PdfItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isMerging, setIsMerging] = useState(false)
  const [mergedPdfUrl, setMergedPdfUrl] = useState<string | null>(null)
  const [mergedFileName, setMergedFileName] = useState<string>("merged.pdf")
  const [mergedSize, setMergedSize] = useState<number>(0)
  const [totalPagesCount, setTotalPagesCount] = useState<number>(0)

  const readPdfDetails = async (file: File): Promise<number> => {
    const arrayBuffer = await file.arrayBuffer()
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
    return pdfDoc.getPageCount()
  }

  const onDrop = useCallback(async (acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setMergedPdfUrl(null)

    if (rejectedFiles.length > 0) {
      setError("Only valid PDF files up to 50MB are supported.")
      return
    }

    const newItems: PdfItem[] = acceptedFiles.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      pageCount: 0,
      size: file.size,
      status: "reading",
    }))

    setPdfFiles((prev) => [...prev, ...newItems])

    for (const item of newItems) {
      try {
        const pageCount = await readPdfDetails(item.file)
        setPdfFiles((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, pageCount, status: "ready" } : p))
        )
      } catch (err) {
        setPdfFiles((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: "error", error: "Could not read PDF structure" } : p
          )
        )
      }
    }
  }, [])

  const moveUp = (index: number) => {
    if (index === 0) return
    setPdfFiles((prev) => {
      const copy = [...prev]
      const temp = copy[index - 1]
      copy[index - 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  const moveDown = (index: number) => {
    if (index === pdfFiles.length - 1) return
    setPdfFiles((prev) => {
      const copy = [...prev]
      const temp = copy[index + 1]
      copy[index + 1] = copy[index]
      copy[index] = temp
      return copy
    })
  }

  const removeFile = (id: string) => {
    setPdfFiles((prev) => prev.filter((p) => p.id !== id))
    setMergedPdfUrl(null)
  }

  const clearAll = () => {
    setPdfFiles([])
    setError(null)
    setMergedPdfUrl(null)
  }

  const handleMerge = async () => {
    const readyFiles = pdfFiles.filter((p) => p.status === "ready")
    if (readyFiles.length < 2) {
      setError("Please add at least 2 PDF files to merge.")
      return
    }

    setIsMerging(true)
    setError(null)

    try {
      const mergedPdf = await PDFDocument.create()

      let totalPages = 0
      for (const item of readyFiles) {
        const arrayBuffer = await item.file.arrayBuffer()
        const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true })
        const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices())
        copiedPages.forEach((page) => mergedPdf.addPage(page))
        totalPages += copiedPages.length
      }

      const mergedPdfBytes = await mergedPdf.save()
      const blob = new Blob([mergedPdfBytes as BlobPart], { type: "application/pdf" })
      const url = URL.createObjectURL(blob)

      const outputName = `pixlexpert_merged_${Date.now()}.pdf`
      setMergedPdfUrl(url)
      setMergedFileName(outputName)
      setMergedSize(blob.size)
      setTotalPagesCount(totalPages)
    } catch (err) {
      setError("Failed to merge PDFs. Please make sure the files are not password-protected.")
    } finally {
      setIsMerging(false)
    }
  }

  const downloadMergedPdf = () => {
    if (!mergedPdfUrl) return
    const link = document.createElement("a")
    link.href = mergedPdfUrl
    link.download = mergedFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxSize: 50 * 1024 * 1024, // 50MB
    disabled: isMerging,
  })

  const readyCount = pdfFiles.filter((p) => p.status === "ready").length
  const totalOriginalSize = pdfFiles.reduce((acc, p) => acc + p.size, 0)

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <Card
        className={`border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
            : isMerging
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
              <Layers className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
            </div>
            <p className="text-xl font-semibold">
              {isDragActive ? "Drop PDF files here" : "Select or Drop PDF Files to Merge"}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Combine multiple PDF documents into one single file easily
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                PDF Documents Only
              </span>
              <span className="dark-glass-pill rounded-full bg-muted px-3 py-1 font-mono dark:bg-white/6">
                Up to 50MB per file
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* PDF List & Controls */}
      {pdfFiles.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg flex items-center gap-2">
              <span>PDF Files to Combine</span>
              <span className="text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                {pdfFiles.length} file{pdfFiles.length > 1 ? "s" : ""}
              </span>
            </h3>
            <Button variant="ghost" size="sm" onClick={clearAll} disabled={isMerging}>
              Clear All
            </Button>
          </div>

          <div className="space-y-2.5">
            {pdfFiles.map((item, index) => (
              <Card key={item.id} className="dark-glass-panel overflow-hidden border-border/60">
                <CardContent className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => moveUp(index)}
                        disabled={index === 0 || isMerging}
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => moveDown(index)}
                        disabled={index === pdfFiles.length - 1 || isMerging}
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>

                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{item.file.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                        <span>{formatFileSize(item.size)}</span>
                        <span>•</span>
                        {item.status === "reading" ? (
                          <span className="text-primary animate-pulse">Reading pages...</span>
                        ) : item.status === "error" ? (
                          <span className="text-destructive font-medium">{item.error}</span>
                        ) : (
                          <span className="font-medium text-foreground/80">{item.pageCount} Pages</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={() => removeFile(item.id)}
                    disabled={isMerging}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Action Bar */}
          {!mergedPdfUrl ? (
            <Button
              onClick={handleMerge}
              disabled={isMerging || readyCount < 2}
              className="w-full h-12 text-base font-semibold shadow-lg"
              size="lg"
            >
              {isMerging ? (
                <>
                  <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                  Merging PDF Documents...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  Merge {readyCount} PDFs into 1 File
                </>
              )}
            </Button>
          ) : (
            <Card className="border-primary/40 bg-primary/5 p-6 text-center space-y-4 animate-fade-in-up">
              <div className="inline-flex p-3 rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="h-8 w-8 animate-success-pop" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-foreground">PDFs Successfully Merged!</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Combined {readyCount} PDFs • Total Pages: {totalPagesCount} • Size: {formatFileSize(mergedSize)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Button onClick={downloadMergedPdf} className="w-full sm:w-auto h-11 px-6 font-medium gap-2">
                  <Download className="h-5 w-5" />
                  Download Merged PDF
                </Button>
                <Button variant="outline" onClick={() => setMergedPdfUrl(null)} className="w-full sm:w-auto h-11 px-6">
                  Merge More PDFs
                </Button>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
