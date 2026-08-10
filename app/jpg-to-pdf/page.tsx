import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageToPdf } from "@/components/image-to-pdf"
import { FileText, ShieldCheck, Sparkles, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "JPG to PDF Converter Online - Convert Images to PDF | PixlExpert",
  description:
    "Convert JPG, PNG, and WebP images to a single PDF document online for free. Page orientation, margins, and fast browser-side privacy.",
  keywords: ["jpg to pdf", "convert image to pdf", "png to pdf", "photos to pdf converter", "combine images to pdf"],
  openGraph: {
    title: "JPG to PDF Converter Online | PixlExpert",
    description: "Convert images to PDF online for free with instant browser processing.",
    type: "website",
  },
}

export default function JpgToPdfPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Multi-Gradient Hero Banner */}
        <section className="relative overflow-hidden border-b border-border/50 bg-card/40 py-8 md:py-12">
          <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
            <div className="absolute left-1/2 -top-24 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
          </div>

          <div className="container mx-auto px-4">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to All Tools
              </Link>
            </div>
            <div className="mx-auto max-w-2xl text-center space-y-2">
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-primary shadow-xs">
                <Sparkles className="h-3 w-3" />
                <span>Image Utility</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Convert Images <span className="text-primary font-black">to PDF</span>
              </h1>
              <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground font-medium leading-relaxed">
                Combine your JPG, PNG, or WebP photos into a single PDF file. Custom page margins, A4/Letter size options, and page re-order controls.
              </p>

              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  100% In-Browser Privacy
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <Zap className="h-3.5 w-3.5 text-emerald-500" />
                  Instant Batch Conversion
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <FileText className="h-3.5 w-3.5 text-emerald-500" />
                  A4 • Letter • Fit Page
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-3xl">
            <ImageToPdf />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
