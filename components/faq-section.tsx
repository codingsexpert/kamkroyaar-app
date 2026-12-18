"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

const faqs = [
  {
    id: 1,
    question: "Are my files uploaded to any external server?",
    answer:
      "Core image, PDF, and exam photo tools process locally inside your browser. Server-assisted compression routes only process files in memory for the request and do not store your documents.",
  },
  {
    id: 2,
    question: "Is PixlExpert completely free to use?",
    answer:
      "Yes. All PDF and image tools are free to use with no account registration or watermarks.",
  },
  {
    id: 3,
    question: "Which formats and file sizes are supported?",
    answer:
      "Images support JPG, PNG, and WebP formats. Documents support PDF files up to 100MB depending on the tool.",
  },
  {
    id: 4,
    question: "Are government exam photo dimensions supported?",
    answer:
      "Yes. Dedicated presets are available for SSC (20–50KB photo and signature) and standard passport photo dimensions.",
  },
]

export function FaqSection() {
  const [openId, setOpenId] = useState<number | null>(1)

  return (
    <section id="faq" className="py-12 md:py-16 border-t border-border/50">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            FAQ
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Common questions
          </h2>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/10 rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-muted/40 cursor-pointer"
                >
                  <span className="text-sm font-medium text-foreground">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-foreground" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
