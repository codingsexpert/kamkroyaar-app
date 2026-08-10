import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageConverter } from "@/components/image-converter"
import { FileType, ShieldCheck, Sparkles, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Image Converter Online - Convert JPG, PNG, WebP | PixlExpert",
  description:
    "Convert JPG, PNG, WebP, GIF, and BMP images online for free. Resize dimensions, convert format with 100% browser-side privacy.",
  keywords: ["image converter", "convert jpg to png", "convert png to webp", "image format converter", "resize image online"],
  openGraph: {
    title: "Image Converter Online - Convert JPG, PNG, WebP | PixlExpert",
    description: "Convert and resize images online with instant browser processing.",
    type: "website",
  },
}

export default function ConvertImagePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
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
                <span>Batch Converter</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Image Format <span className="text-primary font-black">Converter &amp; Resizer</span>
              </h1>
              <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground font-medium leading-relaxed">
                Convert your images to PNG, JPG, or WebP formats in seconds. Optionally resize image dimensions with high quality retention.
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
                  <FileType className="h-3.5 w-3.5 text-emerald-500" />
                  JPG • PNG • WebP • GIF • BMP
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-3xl">
            <ImageConverter />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
