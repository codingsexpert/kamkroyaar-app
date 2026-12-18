"use client"

import Link from "next/link"
import { ArrowRight, MousePointer2 } from "lucide-react"
import { TubesBackground } from "@/components/ui/tubes-background"

export function TubesCtaSection() {
  return (
    <section className="py-12 md:py-16 border-t border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="rounded-2xl border border-border overflow-hidden h-[340px] sm:h-[380px] shadow-sm">
          <TubesBackground>
            <div className="flex flex-col items-center justify-center w-full h-full text-center px-4 sm:px-8 bg-zinc-950/35">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 backdrop-blur-md px-3 py-1 text-[11px] font-medium text-emerald-300 mb-4 pointer-events-auto">
                <MousePointer2 className="h-3 w-3" />
                <span>Interactive 3D • Click anywhere to shift colors</span>
              </span>

              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white max-w-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
                Ready to process your files in seconds?
              </h2>

              <p className="mt-2.5 text-xs sm:text-sm text-zinc-200 max-w-md drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
                Jump straight into compression, PDF editing, or exam photo resizing—100% free in your browser.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 pointer-events-auto">
                <Link
                  href="/pdf-compressor"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 text-sm font-medium shadow-sm transition-colors"
                >
                  <span>Compress PDF</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/image-compressor"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-5 py-2.5 text-sm font-medium transition-colors"
                >
                  <span>Compress Image</span>
                </Link>
              </div>
            </div>
          </TubesBackground>
        </div>
      </div>
    </section>
  )
}
