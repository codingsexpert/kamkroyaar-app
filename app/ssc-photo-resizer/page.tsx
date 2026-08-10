import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageCompressor } from "@/components/image-compressor"
import { PassportPhotoCropper } from "@/components/passport-photo-cropper"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShieldCheck, Zap, Crop, Target, Sparkles, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "SSC Photo & Signature Resizer 2026 - Compress to 20-50KB Online | PixlExpert",
  description:
    "Resize and compress photo (20-50 KB) and signature (10-20 KB) online for SSC CGL, CHSL, MTS, and GD Constable online application forms.",
  keywords: [
    "ssc photo resizer",
    "ssc signature compressor",
    "ssc cgl photo size 20kb to 50kb",
    "ssc mts signature size 10kb to 20kb",
    "ssc photo cropper online",
  ],
  openGraph: {
    title: "SSC Photo & Signature Resizer 2026 | PixlExpert",
    description: "Compress and crop photo & signature for SSC CGL, CHSL, MTS online forms.",
    type: "website",
  },
}

export default function SscPhotoResizerPage() {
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
                <Sparkles className="h-3 w-3 shrink-0" />
                <span>Dedicated SSC Portal Tool</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                SSC Photo <span className="text-primary font-black">&amp; Signature Resizer</span>
              </h1>
              <p className="mx-auto max-w-2xl text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
                Automatically crop and compress your photo (20-50 KB, 3.5x4.5cm) and signature (10-20 KB, 4.0x2.0cm) to pass SSC portal validation error-free.
              </p>

              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  100% Guaranteed SSC Portal Acceptance
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <Zap className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  Auto Preset: Photo 35KB • Sign 15KB
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Tool Selector Section */}
        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-4xl space-y-6">
            <Tabs defaultValue="crop" className="w-full">
              <TabsList className="grid grid-cols-2 h-12 rounded-full border border-border/60 bg-muted/60 p-1 mb-6">
                <TabsTrigger value="crop" className="rounded-full text-xs font-bold flex items-center justify-center gap-1.5 truncate px-2">
                  <Crop className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Step 1: Crop Dimensions</span>
                </TabsTrigger>
                <TabsTrigger value="compress" className="rounded-full text-xs font-bold flex items-center justify-center gap-1.5 truncate px-2">
                  <Target className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Step 2: Compress KB Size</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="crop">
                <PassportPhotoCropper />
              </TabsContent>

              <TabsContent value="compress">
                <ImageCompressor />
              </TabsContent>
            </Tabs>

            {/* SSC Rules Guidance Box */}
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-3">
              <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                <span>📋</span> SSC Official Photo &amp; Signature Rules (2026)
              </h3>
              <ul className="text-xs space-y-2 text-muted-foreground leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span><strong>Photo Size:</strong> File size must be between <strong>20 KB to 50 KB</strong> in JPEG format. Dimensions: 3.5 cm (width) x 4.5 cm (height).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span><strong>Signature Size:</strong> File size must be between <strong>10 KB to 20 KB</strong> in JPEG format. Dimensions: 4.0 cm (width) x 2.0 cm (height).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span><strong>Quality:</strong> Photograph should be without cap, spectacles, and both ears must be clearly visible.</span>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}