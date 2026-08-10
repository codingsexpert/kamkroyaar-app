import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PassportPhotoCropper } from "@/components/passport-photo-cropper"
import { Crop, ShieldCheck, Sparkles, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Passport Photo & Signature Maker Online | PixlExpert",
  description:
    "Crop photo and signature for SSC CGL, UPSC, IBPS Bank, and Indian Passport application forms online for free.",
  keywords: ["passport photo maker", "ssc photo cropper", "upsc photo resizer", "signature cropper online", "passport photo cropper"],
  openGraph: {
    title: "Passport Photo & Signature Maker Online | PixlExpert",
    description: "Crop passport photos & signatures according to official exam standards.",
    type: "website",
  },
}

export default function PassportPhotoPage() {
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
                <span>Official Preset Tool</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                Passport Photo <span className="text-primary font-black">&amp; Signature Cropper</span>
              </h1>
              <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground font-medium leading-relaxed">
                Crop your photo and signature to exact dimensions required for Indian Passport, SSC CGL/CHSL, UPSC, IBPS Bank, and Govt job applications.
              </p>

              <div className="pt-2 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  100% In-Browser Privacy
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <Zap className="h-3.5 w-3.5 text-emerald-500" />
                  Official Exam Dimensions
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/90 px-3 py-1 text-xs font-bold text-foreground shadow-sm">
                  <Crop className="h-3.5 w-3.5 text-emerald-500" />
                  Zoom & Aspect Ratio Controls
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-3xl">
            <PassportPhotoCropper />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
