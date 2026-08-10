"use client"

import { ShieldCheck, Zap, CheckCircle2, Sparkles } from "lucide-react"

export function FeaturesSection() {
  return (
    <section className="py-10 md:py-16 relative overflow-hidden bg-gradient-to-b from-[#eef2ff]/60 via-[#f0f9ff]/60 via-[#fdf2f8]/60 to-[#f5f3ff]/60 dark:from-background dark:to-background">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Top Header (Exact match to user screenshot) */}
        <div className="text-center space-y-3 mb-8">
          {/* Pill Badge */}
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-purple-300/80 bg-purple-100/90 dark:bg-purple-900/30 dark:border-purple-700/50 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
            <span>WHY PIXLEXPERT</span>
          </div>

          {/* Headline */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
            Built for{" "}
            <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-rose-500 bg-clip-text text-transparent">
              Maximum Privacy &amp; Speed
            </span>
          </h2>

          {/* Subtitle */}
          <p className="mx-auto max-w-lg text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
            Unlike cloud-based tools that upload your private files, PixlExpert processes everything 100% inside your device browser.
          </p>
        </div>

        {/* 3 Ultra-Modern Liquid Glass Feature Cards */}
        <div className="space-y-4">
          {/* Card 1: 100% Client-Side */}
          <div className="group rounded-[1.75rem] border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 dark:from-emerald-950/40 dark:via-teal-950/40 dark:to-cyan-950/40 p-4 sm:p-5 shadow-lg shadow-emerald-500/5 hover:border-emerald-500/60 hover:shadow-xl hover:shadow-emerald-500/10 backdrop-blur-xl flex items-center justify-between gap-4 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md shadow-emerald-500/20 ring-4 ring-emerald-500/15 group-hover:scale-105 transition-transform duration-300">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  100% Client-Side
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                  0 Bytes uploaded to external servers
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-300 shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Zero Upload
            </span>
          </div>

          {/* Card 2: Instant WASM Speed */}
          <div className="group rounded-[1.75rem] border border-sky-500/30 bg-gradient-to-r from-sky-500/10 via-blue-500/10 to-indigo-500/10 dark:from-sky-950/40 dark:via-blue-950/40 dark:to-indigo-950/40 p-4 sm:p-5 shadow-lg shadow-sky-500/5 hover:border-sky-500/60 hover:shadow-xl hover:shadow-sky-500/10 backdrop-blur-xl flex items-center justify-between gap-4 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-sky-500 via-blue-500 to-indigo-500 text-white shadow-md shadow-sky-500/20 ring-4 ring-sky-500/15 group-hover:scale-105 transition-transform duration-300">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-foreground group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                  Instant WASM Speed
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                  Sub-second WebAssembly processing
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-sky-600 dark:text-sky-300 shrink-0">
              ⚡ Ultra Fast
            </span>
          </div>

          {/* Card 3: Govt Portal Ready */}
          <div className="group rounded-[1.75rem] border border-purple-500/30 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 dark:from-purple-950/40 dark:via-pink-950/40 dark:to-rose-950/40 p-4 sm:p-5 shadow-lg shadow-purple-500/5 hover:border-purple-500/60 hover:shadow-xl hover:shadow-purple-500/10 backdrop-blur-xl flex items-center justify-between gap-4 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 text-white shadow-md shadow-purple-500/20 ring-4 ring-purple-500/15 group-hover:scale-105 transition-transform duration-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  Govt Portal Ready
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5">
                  SSC, UPSC, IBPS &amp; Passport presets
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-300 shrink-0">
              Official Specs
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
