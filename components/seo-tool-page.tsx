import { CheckCircle2 } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ImageCompressor } from "@/components/image-compressor"
import { PdfCompressor } from "@/components/pdf-compressor"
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
        <section className="border-b border-border/60 bg-muted/30 py-10 dark:border-white/8 dark:bg-white/[0.02]">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-balance text-3xl font-semibold tracking-normal text-foreground md:text-5xl">
                {page.h1}
              </h1>
              <p className="mt-4 text-balance text-base leading-7 text-muted-foreground md:text-lg">
                {page.intro}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {page.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8">
          <div className="mx-auto max-w-4xl">
            {page.tool === "image" ? <ImageCompressor /> : <PdfCompressor />}
          </div>
        </section>

        <section className="border-t border-border/60 bg-muted/25 py-10 dark:border-white/8 dark:bg-white/[0.02]">
          <div className="container mx-auto px-4">
            <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-2">
              {page.faqs.map((faq) => (
                <article key={faq.question} className="rounded-lg border border-border/70 bg-background/70 p-5 dark:border-white/10 dark:bg-white/5">
                  <h2 className="text-base font-semibold tracking-normal">{faq.question}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{faq.answer}</p>
                </article>
              ))}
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
