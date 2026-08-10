"use client"

import { Upload, Sliders, Download, Check, Sparkles } from "lucide-react"

export function HowItWorksSection() {
  return (
    <section className="py-10 md:py-16 relative overflow-hidden bg-transparent">
      <div className="container mx-auto px-4 max-w-4xl space-y-4">
        {/* Section Header */}
        <div className="text-center space-y-3 mb-6">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-purple-500/30 bg-purple-500/15 backdrop-blur-xl px-4 py-1.5 text-xs font-black uppercase tracking-wider text-purple-700 dark:text-purple-300 shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-purple-500" />
            <span>3-STEP WORKFLOW</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-foreground">
            How <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 bg-clip-text text-transparent">PixlExpert</span> Works
          </h2>

          <p className="mx-auto max-w-xl text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed">
            Compress, convert, merge, or sign your documents in 3 simple steps without sign up.
          </p>
        </div>

        {/* Step 1 Liquid Glass Card */}
        <div className="rounded-3xl border border-white/70 dark:border-white/15 bg-white/45 dark:bg-slate-900/45 p-6 sm:p-7 shadow-md backdrop-blur-2xl relative overflow-hidden">
          <div className="flex items-start justify-between mb-2">
            <span className="text-4xl sm:text-5xl font-black text-emerald-500/40 font-mono tracking-tight">01</span>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500 text-white shadow-md">
              <Upload className="h-6 w-6" />
            </div>
          </div>

          <div className="mb-4 space-y-2">
            <span className="inline-block rounded-full bg-white/40 dark:bg-white/10 backdrop-blur-md px-3 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-muted-foreground border border-white/50 dark:border-white/10">
              INSTANT LOAD
            </span>
            <h3 className="text-lg sm:text-xl font-black text-foreground">Select &amp; Drop Files</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium">
              Drag and drop your PDF or image files (JPG, PNG, WebP) directly into the browser workspace.
            </p>
          </div>

          <div className="pt-3 border-t border-white/40 dark:border-white/10 flex items-center justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
            <span>Step 1 of 3</span>
          </div>
        </div>

        {/* Step 2 Liquid Glass Card */}
        <div className="rounded-3xl border border-white/70 dark:border-white/15 bg-white/45 dark:bg-slate-900/45 p-6 sm:p-7 shadow-md backdrop-blur-2xl relative overflow-hidden">
          <div className="flex items-start justify-between mb-2">
            <span className="text-4xl sm:text-5xl font-black text-emerald-500/40 font-mono tracking-tight">02</span>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-md">
              <Sliders className="h-6 w-6" />
            </div>
          </div>

          <div className="mb-4 space-y-2">
            <span className="inline-block rounded-full bg-white/40 dark:bg-white/10 backdrop-blur-md px-3 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-muted-foreground border border-white/50 dark:border-white/10">
              1-CLICK PRESETS
            </span>
            <h3 className="text-lg sm:text-xl font-black text-foreground">Customize &amp; Select Target</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium">
              Set your target size in KB/MB (e.g. SSC 20-50KB), page split ranges, rotation, or draw e-signature.
            </p>
          </div>

          <div className="pt-3 border-t border-white/40 dark:border-white/10 flex items-center justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
            <span>Step 2 of 3</span>
          </div>
        </div>

        {/* Step 3 Liquid Glass Card */}
        <div className="rounded-3xl border border-white/70 dark:border-white/15 bg-white/45 dark:bg-slate-900/45 p-6 sm:p-7 shadow-md backdrop-blur-2xl relative overflow-hidden">
          <div className="flex items-start justify-between mb-2">
            <span className="text-4xl sm:text-5xl font-black text-emerald-500/40 font-mono tracking-tight">03</span>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500 text-white shadow-md">
              <Download className="h-6 w-6" />
            </div>
          </div>

          <div className="mb-4 space-y-2">
            <span className="inline-block rounded-full bg-white/40 dark:bg-white/10 backdrop-blur-md px-3 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-muted-foreground border border-white/50 dark:border-white/10">
              0 SERVER UPLOADS
            </span>
            <h3 className="text-lg sm:text-xl font-black text-foreground">Download Clean Output</h3>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium">
              Preview exact size savings and download your processed PDF or extracted high-res JPGs instantly.
            </p>
          </div>

          <div className="pt-3 border-t border-white/40 dark:border-white/10 flex items-center justify-between text-xs font-black text-emerald-600 dark:text-emerald-400">
            <span>Step 3 of 3</span>
            <Check className="h-4 w-4 text-emerald-500" />
          </div>
        </div>
      </div>
    </section>
  )
}
