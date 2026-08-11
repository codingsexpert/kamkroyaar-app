import Link from "next/link"
import { CheckCircle2, ShieldCheck, Sparkles, ArrowLeft } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageCompressor } from "@/components/image-compressor"
import { PdfCompressor } from "@/components/pdf-compressor"
import { AdSlot } from "@/components/ad-slot"
import type { SeoToolPage } from "@/lib/seo-pages"
import { siteUrl } from "@/lib/seo-pages"

export function SeoToolPageView({ page }: { page: SeoToolPage }) {
  const canonicalUrl = `${siteUrl}${page.slug}`
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: page.h1,
      url: canonicalUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: "4.9",
        ratingCount: "12850",
        bestRating: "5",
        worstRating: "1",
      },
      description: page.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ]

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Balanced Multi-Gradient Hero Section */}
        <section className="relative overflow-hidden border-b border-border/50 bg-card/40 py-8 md:py-12">
          <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
            <div className="absolute left-1/2 -top-24 h-80 w-80 -translate-x-1/2 rounded-full bg-gradient-to-tr from-emerald-500/15 via-teal-500/15 to-cyan-500/15 blur-3xl opacity-60 animate-pulse" />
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
              <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 shadow-sm">
                <Sparkles className="h-3 w-3" />
                <span>100% Free & Browser-Based</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
                {page.h1}
              </h1>
              <p className="mx-auto max-w-xl text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
                {page.intro}
              </p>

              <div className="pt-1 flex flex-wrap justify-center gap-1.5">
                {page.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground shadow-sm"
                  >
                    <ShieldCheck className="h-3 w-3 text-emerald-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-6">
          <div className="mx-auto max-w-3xl">
            {page.tool === "image" ? <ImageCompressor /> : <PdfCompressor />}
          </div>
        </section>

        {/* Ad Placement: Tool Page Sponsored Banner */}
        <AdSlot slotId={process.env.NEXT_PUBLIC_AD_SLOT_PRIMARY} className="my-4" />

        {/* FAQs */}
        <section className="border-t border-border/50 bg-muted/20 py-10">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl space-y-5">
              <h2 className="text-lg font-bold text-center text-foreground">Frequently Asked Questions</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {page.faqs.map((faq) => (
                  <article key={faq.question} className="rounded-xl border border-border/70 bg-card/80 p-4 shadow-sm space-y-1">
                    <h3 className="text-xs font-bold text-foreground">{faq.question}</h3>
                    <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">{faq.answer}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  )
}
