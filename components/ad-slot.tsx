"use client"

import { useEffect, useRef } from "react"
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

  const pushedRef = useRef(false)

  useEffect(() => {
    if (!isConfigured || pushedRef.current) return

    try {
      pushedRef.current = true
      ;(window.adsbygoogle = window.adsbygoogle || []).push({})
    } catch {
      // Ignore hydration/script timing issues and let AdSense retry on refresh.
    }
  }, [isConfigured, normalizedSlotId])

  if (!isConfigured) {
    return null
  }

  return (
    <section
      aria-label={label}
      className={cn(contained ? "container mx-auto px-4" : "w-full" , className)}
    >
      <div className="dark-glass-panel rounded-[1.45rem] border border-border/50 bg-card/55 px-3 py-2 shadow-[0_24px_70px_-48px_rgba(22,34,24,0.16)] backdrop-blur dark:border-white/10 dark:bg-white/5 md:px-3.5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
            {label}
          </span>
        </div>

        <ins
          className={cn("adsbygoogle block w-full overflow-hidden rounded-2xl", minHeightClassName)}
          style={{ display: "block" }}
          data-ad-client={adsenseClient}
          data-ad-slot={normalizedSlotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </section>
  )
}
