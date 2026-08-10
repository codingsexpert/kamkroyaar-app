import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PdfMerger } from "@/components/pdf-merger"
import { Layers, ShieldCheck, Sparkles, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Merge PDF Online - Combine Multiple PDFs into One | PixlExpert",
  description:
    "Merge multiple PDF files into a single PDF document online for free. Re-order pages, fast browser processing, privacy guaranteed.",
  keywords: ["merge pdf", "combine pdf", "pdf merger online", "join pdf files", "merge pdf free"],
  openGraph: {
    title: "Merge PDF Online - Combine Multiple PDFs into One | PixlExpert",
    description: "Merge multiple PDF files into a single PDF document online for free.",
    type: "website",
  },
}

export default function MergePdfPage() {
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
                <span>Popular Utility</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Merge PDF <span className="text-primary font-black">Files Online</span>
              </h1>
              <p className="mx-auto max-w-xl text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
                Combine multiple PDF documents into a single organized file. Adjust page sequence and merge in seconds.
              </p>

              <div className="pt-1 flex flex-wrap justify-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                  100% In-Browser Privacy
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <Zap className="h-3 w-3 text-emerald-500" />
                  Instant Merge
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm">
                  <Layers className="h-3 w-3 text-emerald-500" />
                  Custom Sequence
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-6">
          <div className="mx-auto max-w-3xl">
            <PdfMerger />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
