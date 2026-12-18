"use client"

import { Upload, Sliders, Download } from "lucide-react"

const steps = [
  {
    step: "01",
    title: "Drop your files",
    description: "Select or drag JPG, PNG, WebP, or PDF files directly into the workspace.",
    icon: Upload,
    tone: "bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25",
  },
  {
    step: "02",
    title: "Set your target",
    description: "Pick a target KB/MB size, exam preset, page range, or signature placement.",
    icon: Sliders,
    tone: "bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25",
  },
  {
    step: "03",
    title: "Download instantly",
    description: "Review the exact size reduction and save your output file right away.",
    icon: Download,
    tone: "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25",
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-12 md:py-16 border-t border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            Workflow
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            How it works
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Three straightforward steps—no account creation, no queues.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.step}
                className="rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-5 shadow-[0_6px_20px_rgba(15,23,42,0.05)]"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.tone}`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                  {item.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
