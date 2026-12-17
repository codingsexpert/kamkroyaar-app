"use client"

import Link from "next/link"
import { ArrowRight, ShieldCheck } from "lucide-react"

export function HeroSection() {
  return (
    <section className="pt-10 pb-4 md:pt-14 md:pb-6">
      <div className="container mx-auto px-4 max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs mb-5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>100% Free &amp; Private • Files stay in your browser</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.12]">
          Fast, private{" "}
          <span className="text-emerald-600 dark:text-emerald-400">
            PDF &amp; image tools
          </span>
        </h1>

        <p className="mx-auto mt-3.5 max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed">
          Compress to exact KB/MB targets, merge, split, sign PDFs, and resize exam photos in seconds—no sign-up, zero clutter.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/pdf-compressor"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-sm font-medium shadow-xs transition-colors"
          >
            <span>Compress PDF</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/image-compressor"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-muted/60 text-foreground px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <span>Compress Image</span>
          </Link>
          <Link
            href="/ssc-photo-resizer"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card hover:bg-muted/60 text-foreground px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <span>SSC Photo Resizer</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
