"use client"

import { TubesBackground } from "@/components/ui/tubes-background"

export function LiquidGlassBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-50 pointer-events-none overflow-hidden"
    >
      <TubesBackground
        className="w-full h-full"
        initialColors={["#10b981", "#06b6d4", "#34d399"]}
        initialLightColors={["#10b981", "#22d3ee", "#34d399", "#6ee7b7"]}
      />
      {/* Light scrim so 3D tubes glow through while keeping text legible */}
      <div className="absolute inset-0 bg-background/55 dark:bg-zinc-950/35" />
    </div>
  )
}
