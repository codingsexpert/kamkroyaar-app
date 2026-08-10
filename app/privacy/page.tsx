import type { Metadata } from "next"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ShieldCheck, ArrowLeft, Mail, Lock, EyeOff, Server, Cookie } from "lucide-react"

export const metadata: Metadata = {
  title: "Privacy Policy | PixlExpert - 100% In-Browser Privacy",
  description:
    "PixlExpert Privacy Policy. We process image and PDF files 100% locally in your browser. Zero data upload, zero file retention.",
}

const privacySections = [
  {
    icon: Lock,
    title: "1. 100% In-Browser & Local File Processing",
    body: "At PixlExpert, privacy is built directly into our architecture. All core tools—including PDF merging, splitting, rotation, watermarking, electronic signatures, SSC photo resizer, image converter, and AI upscaler—execute 100% locally inside your web browser. Your images and documents never leave your device RAM and are never uploaded to any remote server or database.",
  },
  {
    icon: EyeOff,
    title: "2. Zero File Storage & Zero Data Retention",
    body: "We do not store, copy, analyze, or retain any of your uploaded files or created documents. Once you close your browser tab or clear your browser session, all file data is completely wiped from your browser memory. For server-assisted tasks like optional PDF encryption or compression fallback, temporary files are processed in ephemeral system RAM and immediately deleted upon request completion.",
  },
  {
    icon: Server,
    title: "3. No Personal Data Collection",
    body: "You can use all PixlExpert PDF and Image tools completely anonymously without creating an account, registering, or providing personal identifiers. When you contact us via our Contact Form, your name, email, and message are securely delivered directly to our support inbox (mukeshcodingsexpert@gmail.com) and are used solely to respond to your inquiry.",
  },
  {
    icon: Cookie,
    title: "4. Cookies & Third-Party Services (Google AdSense)",
    body: "PixlExpert uses standard browser cookies and local storage only to remember user UI theme preferences (Dark/Light mode). Third-party vendors, including Google AdSense, may use cookies to serve non-intrusive advertisements based on previous visits to our website. Users may opt out of personalized advertising by visiting Google Ads Settings.",
  },
  {
    icon: Mail,
    title: "5. Contact & Privacy Inquiries",
    body: "If you have any questions or feedback regarding our privacy practices or wish to submit a privacy inquiry, please feel free to reach out directly to our team at mukeshcodingsexpert@gmail.com or via our Contact Us page.",
  },
]

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        {/* Banner */}
        <section className="border-b border-border/60 bg-muted/30 py-10 dark:border-white/8 dark:bg-white/[0.02]">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="mb-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
              </Link>
            </div>
            <div className="mx-auto max-w-3xl text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> 100% Private In-Browser Workflow
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">
                Privacy Policy
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                Last updated: August 2026 • Effective for all PixlExpert visitors
              </p>
            </div>
          </div>
        </section>

        {/* Content */}
        <section className="container mx-auto px-4 py-12 max-w-3xl space-y-6">
          {privacySections.map((section) => {
            const Icon = section.icon
            return (
              <div
                key={section.title}
                className="rounded-2xl border border-border/70 bg-card p-6 shadow-xs space-y-3 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-foreground">{section.title}</h2>
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground font-medium pl-13">
                  {section.body}
                </p>
              </div>
            )
          })}

          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 text-center space-y-3">
            <h3 className="text-base font-bold text-foreground">Have questions about our privacy policy?</h3>
            <p className="text-xs text-muted-foreground font-medium">
              We are committed to full transparency. Contact us anytime at{" "}
              <a href="mailto:mukeshcodingsexpert@gmail.com" className="font-bold text-primary underline">
                mukeshcodingsexpert@gmail.com
              </a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
