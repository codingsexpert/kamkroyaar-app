import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PdfSplitter } from "@/components/pdf-splitter"
import { Scissors, ShieldCheck, Sparkles, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Split PDF Online - Extract Pages from PDF | PixlExpert",
  description:
    "Split PDF files online for free. Extract specific pages or page ranges from PDF documents with instant 100% browser-side privacy.",
  keywords: ["split pdf", "extract pdf pages", "pdf splitter online", "separate pdf pages", "split pdf free"],
  openGraph: {
    title: "Split PDF Online - Extract Pages from PDF | PixlExpert",
    description: "Split PDF files online for free. Extract specific pages or page ranges instantly.",
    type: "website",
  },
}

export default function SplitPdfPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/50 bg-card/40 py-8 md:py-12">
          <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
            <div className="absolute left-1/2 -top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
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
                <span>Instant Extractor</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Split PDF <span className="text-primary font-black">Extract Pages</span>
              </h1>
              <p className="mx-auto max-w-xl text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
                Extract specific pages or custom ranges (e.g. 1, 3-5, 8) from your PDF files with instant 100% browser privacy.
              </p>

              <div className="pt-1 flex flex-wrap justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                  100% In-Browser Privacy
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <Zap className="h-3 w-3 text-emerald-500" />
                  Instant Page Extraction
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <Scissors className="h-3 w-3 text-emerald-500" />
                  Custom Range Selection
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-6">
          <div className="mx-auto max-w-3xl">
            <PdfSplitter />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
