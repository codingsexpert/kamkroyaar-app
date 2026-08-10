import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Shield, Sparkles, FileText } from "lucide-react"
import { PdfToWord } from "@/components/pdf-to-word"

export const metadata: Metadata = {
  title: "PDF to Word (.docx) Converter - Convert PDF to Editable Text | PixlExpert",
  description:
    "Convert PDF pages to editable Word documents (.docx) and structured text online for free. 100% in-browser processing with 0% server uploads.",
}

export default function ImageToTextPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 bg-gradient-to-b from-background via-muted/30 to-background">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Navigation Breadcrumb */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Tools
          </Link>
        </div>

        {/* Page Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-1 text-xs font-black text-blue-600 dark:text-blue-400 shadow-xs">
            <FileText className="h-3.5 w-3.5" /> PDF Document Utility
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-foreground tracking-tight">
            PDF to Word <span className="text-primary font-black">(.docx) &amp; Text Converter</span>
          </h1>
          <p className="text-sm text-muted-foreground font-medium max-w-2xl mx-auto">
            Extract clean structured text from any PDF document and export as an authentic Microsoft Word (.docx) file or text file with zero server uploads.
          </p>

          <div className="flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground pt-1">
            <span className="flex items-center gap-1">
              <Shield className="h-3.5 w-3.5 text-emerald-500" /> 100% In-Browser Privacy
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-blue-500" /> Real .DOCX Export
            </span>
          </div>
        </div>

        {/* Main PDF to Word Converter Component */}
        <PdfToWord />
      </div>
    </div>
  )
}
