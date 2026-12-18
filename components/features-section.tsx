"use client"

import { ShieldCheck, Zap, GraduationCap, Layers } from "lucide-react"

export function FeaturesSection() {
  return (
    <section className="py-12 md:py-16 border-t border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
            Why PixlExpert
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Built for privacy, speed, and exact limits
          </h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Clean utilities engineered to hit portal upload requirements without sign-ups or stored files.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid gap-4 grid-cols-1 md:grid-cols-12">
          {/* Card 1: Privacy Pipeline */}
          <div className="md:col-span-7 rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)] flex flex-col justify-between gap-5">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25 mb-3.5">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                100% Client-Side Privacy
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-lg">
                Core PDF merging, splitting, signing, watermarking, and exam photo cropping execute directly inside your browser memory.
              </p>
            </div>

            <div className="rounded-lg border border-border/80 bg-muted/40 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-muted-foreground">document.pdf</span>
              <span className="text-muted-foreground/50">→</span>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-400 font-medium">
                Browser Engine
              </span>
              <span className="text-muted-foreground/50">→</span>
              <span className="text-foreground font-medium">0 KB stored</span>
            </div>
          </div>

          {/* Card 2: Exact KB/MB Precision */}
          <div className="md:col-span-5 rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)] flex flex-col justify-between gap-5">
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25 mb-3.5">
                <Zap className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                Exact Target Compression
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Dial in 50KB, 100KB, 1MB, or any custom limit for strict upload portals.
              </p>
            </div>

            <div className="rounded-lg border border-border/80 bg-muted/40 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-muted-foreground">Target: 100 KB</span>
                <span className="text-emerald-400 font-semibold">96 KB</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                <div className="h-full w-[92%] rounded-full bg-emerald-500" />
              </div>
            </div>
          </div>

          {/* Card 3: Exam Presets */}
          <div className="md:col-span-5 rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25 mb-3.5">
              <GraduationCap className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              SSC &amp; Passport Ready
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              One-click presets for SSC CGL/CHSL (20–50KB), signatures, and standard passport dimensions.
            </p>
          </div>

          {/* Card 4: Unified Suite */}
          <div className="md:col-span-7 rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-5 sm:p-6 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25 mb-3.5">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <h3 className="text-base font-semibold text-foreground">
              16+ Tools in One Consistent Interface
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Switch seamlessly between PDF compression, merging, page organization, e-signing, image conversion, and OCR without juggling multiple websites.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
