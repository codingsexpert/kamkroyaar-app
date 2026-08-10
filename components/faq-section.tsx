"use client"

import { useState } from "react"
import { HelpCircle, ChevronDown, Sparkles } from "lucide-react"

const faqs = [
  {
    id: 1,
    question: "Are my files uploaded to any external server?",
    answer:
      "No. All image compression, PDF merging, splitting, watermarking, e-signing, and cropping happen 100% locally inside your web browser. Your private documents never leave your device.",
    hoverBg: "bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 border-emerald-500/30 shadow-emerald-500/10",
    badgeBg: "bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 text-white",
    idleBadgeBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    titleGradient: "bg-gradient-to-r from-emerald-600 via-teal-500 to-cyan-500 bg-clip-text text-transparent",
    arrowColor: "text-emerald-500",
    dividerColor: "border-emerald-500/20",
  },
  {
    id: 2,
    question: "Is PixlExpert completely free to use?",
    answer:
      "Yes! All 16 Image and PDF tools are 100% free with no hidden fees, mandatory registration, or daily usage caps.",
    hoverBg: "bg-gradient-to-r from-purple-500/15 via-pink-500/15 to-rose-500/15 border-purple-500/30 shadow-purple-500/10",
    badgeBg: "bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 text-white",
    idleBadgeBg: "bg-purple-500/15 text-purple-600 dark:text-purple-300",
    titleGradient: "bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 bg-clip-text text-transparent",
    arrowColor: "text-purple-500",
    dividerColor: "border-purple-500/20",
  },
  {
    id: 3,
    question: "Which formats are supported for compression & conversion?",
    answer:
      "For images, JPG, PNG, and WebP formats are supported up to 10MB per file. For documents, PDF files up to 100MB are supported.",
    hoverBg: "bg-gradient-to-r from-indigo-500/15 via-blue-500/15 to-sky-500/15 border-indigo-500/30 shadow-indigo-500/10",
    badgeBg: "bg-gradient-to-tr from-indigo-500 via-blue-500 to-sky-500 text-white",
    idleBadgeBg: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
    titleGradient: "bg-gradient-to-r from-indigo-600 via-blue-500 to-sky-500 bg-clip-text text-transparent",
    arrowColor: "text-indigo-500",
    dividerColor: "border-indigo-500/20",
  },
  {
    id: 4,
    question: "Are Govt Exam photo dimensions supported?",
    answer:
      "Yes. Dedicated 1-click presets are available for SSC (CGL/CHSL/MTS/GD 20-50KB), UPSC, IBPS Bank exams, and official Indian Passport photo standards.",
    hoverBg: "bg-gradient-to-r from-fuchsia-500/15 via-rose-500/15 to-amber-500/15 border-fuchsia-500/30 shadow-fuchsia-500/10",
    badgeBg: "bg-gradient-to-tr from-fuchsia-500 via-rose-500 to-amber-500 text-white",
    idleBadgeBg: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300",
    titleGradient: "bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-500 bg-clip-text text-transparent",
    arrowColor: "text-fuchsia-500",
    dividerColor: "border-fuchsia-500/20",
  },
]

export function FaqSection() {
  const [openId, setOpenId] = useState<number | null>(2) // Default open Q2 as shown in screenshot

  return (
    <section id="faq" className="border-t border-border bg-muted/30 py-12 dark:border-white/8 dark:bg-white/[0.02] md:py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center mb-8">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-purple-600 dark:text-purple-300 shadow-xs">
            <HelpCircle className="h-3.5 w-3.5 text-purple-500" />
            <span>Need to know</span>
          </div>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground md:text-3xl">
            Frequently Asked <span className="bg-gradient-to-r from-purple-500 via-pink-500 via-rose-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent">Questions</span>
          </h2>
          <p className="mt-2 text-sm text-muted-foreground font-medium">
            Click or hover over any question to reveal instant detailed answers.
          </p>
        </div>

        {/* ONE SINGLE UNIFIED GLASS CARD CONTAINER */}
        <div className="mx-auto max-w-4xl">
          <div className="rounded-3xl border border-white/60 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 p-2.5 sm:p-3.5 shadow-xl backdrop-blur-2xl space-y-2">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id

              return (
                <div
                  key={faq.id}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  onMouseEnter={() => setOpenId(faq.id)}
                  className={`group rounded-2xl transition-all duration-300 px-4 sm:px-6 py-3.5 sm:py-4 cursor-pointer select-none border ${
                    isOpen
                      ? `${faq.hoverBg} shadow-md`
                      : "border-transparent hover:bg-white/50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  {/* Question Header Row */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                          isOpen
                            ? `${faq.badgeBg} shadow-md shadow-purple-500/20 scale-105`
                            : faq.idleBadgeBg
                        }`}
                      >
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <h3
                        className={`text-sm sm:text-base font-extrabold transition-colors duration-200 ${
                          isOpen ? faq.titleGradient : "text-foreground group-hover:text-primary"
                        }`}
                      >
                        {faq.question}
                      </h3>
                    </div>

                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ${
                        isOpen ? `rotate-180 bg-purple-500/15 ${faq.arrowColor}` : "text-muted-foreground"
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>

                  {/* Butter-Smooth 60FPS Fluid Grid Accordion */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`pt-3.5 mt-3 border-t ${faq.dividerColor} text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed transition-opacity duration-300 ${
                          isOpen ? "opacity-100" : "opacity-0"
                        }`}
                      >
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
