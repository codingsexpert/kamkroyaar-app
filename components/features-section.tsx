"use client"

import { ShieldCheck, Zap, CheckCircle2 } from "lucide-react"

const features = [
  {
    title: "100% Private Processing",
    description: "Core image, PDF, and exam photo tools run directly in your browser without storing your files.",
    icon: ShieldCheck,
  },
  {
    title: "Fast Target-Size Compression",
    description: "Hit exact KB or MB upload limits for forms, portals, and email attachments in seconds.",
    icon: Zap,
  },
  {
    title: "Exam & Portal Ready",
    description: "Built-in presets for SSC, UPSC, and passport photo dimensions and signature limits.",
    icon: CheckCircle2,
  },
]

export function FeaturesSection() {
  return (
    <section className="py-12 md:py-16 border-t border-border/50">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Why PixlExpert
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Built for privacy, speed, and precision
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Clean, distraction-free utilities designed to get your files ready without sign-ups or watermarks.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3.5">
                  <Icon className="h-4.5 w-4.5" />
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
