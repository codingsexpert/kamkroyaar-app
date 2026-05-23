"use client"

import { useEffect } from "react"
import { cn } from "@/lib/utils"

declare global {
  interface Window {
    adsbygoogle?: unknown[]
  }
}

interface AdSlotProps {
  slotId?: string
  label?: string
  className?: string
  minHeightClassName?: string
  contained?: boolean
}

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim()

export function AdSlot({
  slotId,
  label = "Sponsored",
  className,
  minHeightClassName = "min-h-[112px] md:min-h-[132px]",
  contained = true,
}: AdSlotProps) {
  const normalizedSlotId = slotId?.trim()
  const isConfigured = Boolean(adsenseClient && normalizedSlotId)

  useEffect(() => {
    if (!isConfigured) return

    try {
      window.adsbygoogle = window.adsbygoogle || []
      window.adsbygoogle.push({})
    } catch {
      // Ignore hydration/script timing issues and let AdSense retry on refresh.
    }
  }, [isConfigured, slotId])

  return (
    <section
      aria-label={label}
      className={cn(contained ? "container mx-auto px-4" : "w-full" , className)}
    >
      <div className="dark-glass-panel rounded-[1.45rem] border border-border/70 bg-card/70 px-4 py-3 shadow-[0_24px_70px_-42px_rgba(22,34,24,0.18)] backdrop-blur dark:border-white/10 dark:bg-white/5 md:px-4.5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {label}
          </span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80">
            Ad Space
          </span>
        </div>

        {isConfigured ? (
          <ins
            className={cn("adsbygoogle block w-full overflow-hidden rounded-2xl", minHeightClassName)}
            style={{ display: "block" }}
            data-ad-client={adsenseClient}
            data-ad-slot={normalizedSlotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : (
          <div
            className={cn(
              "flex w-full items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/35 px-4 text-center text-sm text-muted-foreground dark:border-white/10 dark:bg-white/4",
              minHeightClassName
            )}
          >
            Ad slot scaffold ready. Baad me AdSense client aur slot ID add karte hi yahan ad render hogi.
          </div>
        )}
      </div>
    </section>
  )
}
