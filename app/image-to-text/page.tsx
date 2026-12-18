import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, Shield, ScanText } from "lucide-react"
import { ImageToText } from "@/components/image-to-text"

export const metadata: Metadata = {
  title: "Image to Text (OCR) Converter - Extract Text from Images | PixlExpert",
  description:
    "Extract editable text from JPG, PNG, and WebP images online for free. 100% in-browser OCR processing with 0% server uploads.",
}

export default function ImageToTextPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 bg-transparent">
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <ScanText className="h-3.5 w-3.5" /> Browser OCR Utility
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold text-foreground tracking-tight">
            Image to Text <span className="text-emerald-600 dark:text-emerald-400">(OCR) Converter</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
            Extract editable text from any JPG, PNG, or WebP image directly in your browser with zero server uploads.
          </p>

          <div className="flex items-center justify-center gap-4 text-xs font-medium text-muted-foreground pt-1">
            <span className="flex items-center gap-1">
              <Shield className="h-3.5 w-3.5 text-emerald-500" /> 100% In-Browser Privacy
            </span>
          </div>
        </div>

        {/* Main Image to Text Component */}
        <ImageToText />
      </div>
    </div>
  )
}
