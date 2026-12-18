"use client"

import { useMemo, useState } from "react"
import { useTheme } from "next-themes"
import { RotateCcw } from "lucide-react"
import { CircularGallery } from "@/components/ui/circular-gallery"

function makePreviewCard(
  tag: string,
  title: string,
  metric: string,
  dark: boolean
): string {
  const bg = dark ? "#0f172a" : "#ffffff"
  const surface = dark ? "#1e293b" : "#f8fafc"
  const border = dark ? "#334155" : "#e2e8f0"
  const fg = dark ? "#f8fafc" : "#0f172a"
  const muted = dark ? "#94a3b8" : "#64748b"
  const accent = "#10b981"

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="${bg}" />
    <rect x="32" y="32" width="736" height="536" rx="28" fill="${surface}" stroke="${border}" stroke-width="3" />
    <circle cx="88" cy="84" r="8" fill="${border}" />
    <circle cx="116" cy="84" r="8" fill="${border}" />
    <circle cx="144" cy="84" r="8" fill="${border}" />
    <rect x="64" y="136" width="210" height="42" rx="21" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.35" stroke-width="2" />
    <text x="169" y="164" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="${accent}">${tag}</text>
    <text x="64" y="268" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="800" fill="${fg}">${title}</text>
    <text x="64" y="330" font-family="monospace" font-size="30" font-weight="600" fill="${muted}">${metric}</text>
    <rect x="64" y="396" width="672" height="14" rx="7" fill="${border}" />
    <rect x="64" y="396" width="520" height="14" rx="7" fill="${accent}" />
    <text x="64" y="492" font-family="system-ui, -apple-system, sans-serif" font-size="22" font-weight="600" fill="${muted}">100% Client-Side • PixlExpert</text>
  </svg>`

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function GalleryShowcaseSection() {
  const { resolvedTheme } = useTheme()
  const [resetKey, setResetKey] = useState(0)
  const isDark = resolvedTheme === "dark"

  const items = useMemo(
    () => [
      {
        image: makePreviewCard("PDF ENGINE", "Compress PDF", "4.8 MB -> 412 KB (-91%)", isDark),
        text: "Compress PDF",
      },
      {
        image: makePreviewCard("IMAGE ENGINE", "Compress Image", "2.4 MB -> 94 KB (-96%)", isDark),
        text: "Compress Image",
      },
      {
        image: makePreviewCard("EXAM PORTAL", "SSC Photo Resizer", "1.6 MB -> 34 KB (Ready)", isDark),
        text: "SSC Photo Resizer",
      },
      {
        image: makePreviewCard("PDF SUITE", "Merge & Split PDF", "Multi-file -> Clean PDF", isDark),
        text: "Merge & Split",
      },
      {
        image: makePreviewCard("E-SIGN", "Sign & Watermark", "Stamp & Protect 256-bit", isDark),
        text: "Sign & Protect",
      },
      {
        image: makePreviewCard("OCR + HD", "Upscale & Extract", "2x / 4x HD + Text OCR", isDark),
        text: "Upscale & OCR",
      },
    ],
    [isDark]
  )

  return (
    <section className="py-12 md:py-16 border-t border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Interactive Showcase
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              Explore tools in motion
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Drag horizontally or scroll inside the canvas to browse capabilities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setResetKey((k) => k + 1)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-border bg-card hover:bg-muted/60 px-3.5 py-2 text-xs font-medium text-foreground transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Reset View</span>
          </button>
        </div>

        <div className="relative h-[320px] sm:h-[400px] w-full rounded-2xl border border-border bg-card/60 overflow-hidden shadow-sm">
          <CircularGallery
            key={`${resetKey}-${isDark ? "dark" : "light"}`}
            items={items}
            bend={2.5}
            textColor={isDark ? "#f8fafc" : "#0f172a"}
            borderRadius={0.08}
            font="600 26px sans-serif"
            scrollEase={0.05}
            scrollSpeed={2.2}
          />
        </div>
      </div>
    </section>
  )
}
