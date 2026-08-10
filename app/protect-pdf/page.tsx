import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PdfProtector } from "@/components/pdf-protector"
import { Lock, ShieldCheck, Zap, ArrowLeft } from "lucide-react"

export const metadata: Metadata = {
  title: "Protect PDF Online - Encrypt & Unlock PDF | PixlExpert",
  description:
    "Add strong password protection to PDF files or remove passwords from protected PDFs online for free. 100% browser-side privacy.",
  keywords: ["protect pdf", "encrypt pdf online", "unlock pdf", "pdf password remover", "lock pdf with password"],
  openGraph: {
    title: "Protect & Unlock PDF Online | PixlExpert",
    description: "Password protect or unlock PDF documents with 100% browser privacy.",
    type: "website",
  },
}

export default function ProtectPdfPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="border-b border-border/60 bg-muted/30 py-10 dark:border-white/8 dark:bg-white/[0.02]">
          <div className="container mx-auto px-4">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to All Tools
              </Link>
            </div>
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-balance text-3xl font-semibold tracking-normal text-foreground md:text-5xl">
                Password Protect & Unlock PDF
              </h1>
              <p className="mt-4 text-balance text-base leading-7 text-muted-foreground md:text-lg">
                Encrypt your PDF documents with custom passwords or remove owner protection safely in your browser.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  100% In-Browser Encryption
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6">
                  <Zap className="h-3.5 w-3.5 text-primary" />
                  Instant Lock & Unlock
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6">
                  <Lock className="h-3.5 w-3.5 text-primary" />
                  128-bit AES Security
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-4xl">
            <PdfProtector />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
