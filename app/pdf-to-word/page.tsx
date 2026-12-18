import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Shield, PenTool } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PdfToWord } from "@/components/pdf-to-word"

export const metadata: Metadata = {
  title: "PDF & Image Markup Studio - Draw, Highlight & Annotate PDF | PixlExpert",
  description:
    "Freehand draw ink loops, highlight text with markers & place text boxes on PDF documents or images online. 100% in-browser privacy.",
  keywords: [
    "freehand draw pdf online",
    "pdf markup tool",
    "pdf highlighter pen tool",
    "pdf annotator online",
    "draw on pdf online free",
  ],
  openGraph: {
    title: "PDF & Image Markup Studio | PixlExpert",
    description:
      "Freehand draw ink loops & highlight text on PDF documents online with 100% in-browser privacy.",
  },
}

export default function PdfToWordPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-10 md:py-14 bg-transparent">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to All Tools
            </Link>
          </div>

          <div className="text-center space-y-3 mb-8">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <PenTool className="h-3.5 w-3.5" /> PDF &amp; Image Markup Toolbar
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground tracking-tight">
              PDF &amp; Image <span className="text-emerald-600 dark:text-emerald-400">Markup Studio</span>
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Draw freehand ink loops, annotate text &amp; add highlighters directly on PDF documents or images—all inside your browser, zero uploads.
            </p>

            <div className="flex items-center justify-center gap-4 text-xs font-medium text-muted-foreground pt-1">
              <span className="flex items-center gap-1">
                <Shield className="h-3.5 w-3.5 text-emerald-500" /> 100% In-Browser Privacy
              </span>
            </div>
          </div>

          <PdfToWord />
        </div>
      </main>
      <Footer />
    </div>
  )
}
