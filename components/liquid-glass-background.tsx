"use client"

export function LiquidGlassBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-50 pointer-events-none overflow-hidden"
    >
      {/* Subtle architectural dot grid fading out toward edges */}
      <div
        className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_40%,transparent_100%)] opacity-55 dark:opacity-45"
      />
      {/* Soft top emerald ambient wash */}
      <div className="absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(16,185,129,0.10),transparent)] dark:bg-[radial-gradient(ellipse_70%_50%_at_50%_-10%,rgba(16,185,129,0.14),transparent)]" />
    </div>
  )
}
