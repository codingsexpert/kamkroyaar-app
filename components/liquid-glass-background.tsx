"use client"

import { TubesBackground } from "@/components/ui/tubes-background"

export function LiquidGlassBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-50 pointer-events-none overflow-hidden"
    >
      <TubesBackground className="w-full h-full" />
      {/* Subtle translucent veil so foreground text and cards remain crisp */}
      <div className="absolute inset-0 bg-background/70 dark:bg-zinc-950/60" />
    </div>
  )
}
