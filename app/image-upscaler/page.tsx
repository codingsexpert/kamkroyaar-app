import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageUpscaler } from "@/components/image-upscaler"
import { Sparkles, ShieldCheck, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "AI Image Upscaler & HD Enhancer - 100% Free Online",
  description:
    "Enlarge and upscale images 2x, 3x, 4x with sharp high resolution online. 100% free and in-browser privacy.",
  keywords: [
    "image upscaler",
    "hd image enhancer",
    "photo resolution increaser",
    "upscale image 4x online",
    "free image upscaler",
  ],
}

export default function ImageUpscalerPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 space-y-6">
        <section className="relative overflow-hidden border-b border-border/50 bg-card/40 py-8 md:py-12">
          <div className="container mx-auto px-4 text-center space-y-2 max-w-2xl">
            <div className="mb-4 text-left">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to All Tools
              </Link>
            </div>
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-pink-600 dark:text-pink-400 shadow-sm">
              <Sparkles className="h-3 w-3" />
              <span>AI HD ENHANCER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              AI Image Upscaler &amp; HD Enhancer
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground font-medium max-w-xl mx-auto">
              Increase photo dimensions and sharpness by 2x, 3x, or 4x with zero quality loss. 100% client-side privacy.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 py-4 max-w-3xl">
          <ImageUpscaler />
        </section>
      </main>
      <Footer />
    </div>
  )
}
