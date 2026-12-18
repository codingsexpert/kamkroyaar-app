"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  GraduationCap,
  ImageIcon,
  Lock,
  ShieldCheck,
  UploadCloud,
} from "lucide-react"

type QuickTab = "pdf" | "image" | "exam"

const quickModes: Record<
  QuickTab,
  {
    label: string
    href: string
    cta: string
    sampleName: string
    beforeSize: string
    afterSize: string
    saved: string
    presets: Array<{ label: string; href: string }>
  }
> = {
  pdf: {
    label: "PDF",
    href: "/pdf-compressor",
    cta: "Open PDF Compressor",
    sampleName: "application_documents.pdf",
    beforeSize: "4.8 MB",
    afterSize: "412 KB",
    saved: "91% smaller",
    presets: [
      { label: "500 KB", href: "/compress-pdf-to-500kb" },
      { label: "1 MB", href: "/compress-pdf-to-1mb" },
      { label: "2 MB", href: "/compress-pdf-to-2mb" },
      { label: "Merge PDF", href: "/merge-pdf" },
    ],
  },
  image: {
    label: "Image",
    href: "/image-compressor",
    cta: "Open Image Compressor",
    sampleName: "profile_photo_hd.jpg",
    beforeSize: "2.4 MB",
    afterSize: "94 KB",
    saved: "96% smaller",
    presets: [
      { label: "50 KB", href: "/compress-image-to-50kb" },
      { label: "100 KB", href: "/compress-image-to-100kb" },
      { label: "200 KB", href: "/compress-image-to-200kb" },
      { label: "Convert", href: "/convert-image" },
    ],
  },
  exam: {
    label: "Exam Photo",
    href: "/ssc-photo-resizer",
    cta: "Open SSC Photo Resizer",
    sampleName: "ssc_cgl_photo_sign.jpg",
    beforeSize: "1.6 MB",
    afterSize: "34 KB",
    saved: "Portal ready",
    presets: [
      { label: "SSC 20–50 KB", href: "/ssc-photo-resizer" },
      { label: "Passport", href: "/passport-photo-maker" },
      { label: "Upscale 2x", href: "/image-upscaler" },
    ],
  },
}

export function HeroSection() {
  const [tab, setTab] = useState<QuickTab>("pdf")
  const active = quickModes[tab]

  return (
    <section className="pt-10 pb-8 md:pt-16 md:pb-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Copy & Actions */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/8 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>100% Free &amp; Private • Runs in your browser</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-foreground leading-[1.08]">
              Every PDF &amp; image tool,{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                in one fast workspace.
              </span>
            </h1>

            <p className="mx-auto lg:mx-0 mt-4 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
              Compress files to exact KB or MB limits, merge, split, sign PDFs, and resize exam photos in seconds—with zero sign-up and no watermarks.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link
                href="/pdf-compressor"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-sm font-medium shadow-xs transition-all hover:-translate-y-0.5"
              >
                <span>Start Compressing</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#tools"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-muted/60 text-foreground px-5 py-2.5 text-sm font-medium transition-colors"
              >
                <span>Browse 16 Tools</span>
              </a>
            </div>

            {/* Subtle Proof Row */}
            <div className="mt-7 pt-6 border-t border-border/60 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Zero file storage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Client-side processing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Exact KB / MB targets
              </span>
            </div>
          </div>

          {/* Right Column: Interactive App Frame Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card shadow-[0_12px_36px_rgba(15,23,42,0.07)] overflow-hidden">
              {/* Window Top Bar */}
              <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                  <span className="h-2.5 w-2.5 rounded-full bg-border" />
                </div>
                <div className="inline-flex items-center rounded-md border border-border bg-background p-0.5 text-[11px] font-medium">
                  {(
                    [
                      { id: "pdf", label: "PDF", icon: FileText },
                      { id: "image", label: "Image", icon: ImageIcon },
                      { id: "exam", label: "Exam", icon: GraduationCap },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon
                    const isActive = tab === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTab(item.id)}
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 transition-colors cursor-pointer ${
                          isActive
                            ? "bg-emerald-600 text-white"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{item.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Workspace Body */}
              <div className="p-4 sm:p-5 space-y-4">
                <Link
                  href={active.href}
                  className="group block rounded-xl border border-dashed border-border hover:border-emerald-500/60 bg-muted/25 hover:bg-emerald-500/[0.03] p-5 text-center transition-all"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <UploadCloud className="h-5 w-5" />
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-foreground">
                    {active.cta}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Click to launch workspace &amp; drop your file
                  </p>
                </Link>

                {/* Live Result Preview Row */}
                <div className="rounded-xl border border-border bg-background/70 px-3.5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate font-mono">
                      {active.sampleName}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                      {active.beforeSize} →{" "}
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {active.afterSize}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    {active.saved}
                  </span>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground mr-1">
                    Quick presets:
                  </span>
                  {active.presets.map((preset) => (
                    <Link
                      key={preset.label}
                      href={preset.href}
                      className="rounded-md border border-border bg-muted/40 hover:bg-muted px-2 py-1 text-[11px] font-medium text-foreground transition-colors"
                    >
                      {preset.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
