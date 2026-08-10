import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Shield, Sparkles, PenTool } from "lucide-react"
import { PdfToWord } from "@/components/pdf-to-word"

export const metadata: Metadata = {
  title: "PDF & Image Markup Studio - Draw, Highlight & Annotate PDF | PixlExpert",
  description:
    "Freehand draw ink loops, highlight text with neon markers & place text boxes on PDF documents or images online. 100% in-browser privacy.",
  keywords: [
    "freehand draw pdf online",
    "pdf markup tool",
    "pdf highlighter pen tool",
    "pdf annotator online",
    "draw on pdf online free",
  ],
  openGraph: {
    title: "PDF & Image Markup Studio | PixlExpert",
    description: "Freehand draw ink loops & highlight text on PDF documents online with 100% in-browser privacy.",
  },
}

export default function PdfToWordPage() {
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-1 text-xs font-black text-rose-600 dark:text-rose-400 shadow-xs">
            <PenTool className="h-3.5 w-3.5" /> PDF &amp; Image Markup Toolbar
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-foreground tracking-tight">
            PDF &amp; Image <span className="text-primary font-black">Markup Studio</span>
          </h1>
          <p className="text-sm text-muted-foreground font-medium max-w-2xl mx-auto">
            Draw freehand ink loops, annotate text &amp; add neon highlighters directly on PDF documents or images — all inside your browser, zero uploads.
          </p>

          <div className="flex items-center justify-center gap-4 text-xs font-bold text-muted-foreground pt-1">
            <span className="flex items-center gap-1">
              <Shield className="h-3.5 w-3.5 text-emerald-500" /> 100% In-Browser Privacy
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-rose-500" /> Smooth Freehand Pen &amp; Neon Marker
            </span>
          </div>
        </div>

        {/* Main Markup Tool Component */}
        <PdfToWord />
      </div>
    </div>
  )
}
