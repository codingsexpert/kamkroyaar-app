"use client"

export function LiquidGlassBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-50 pointer-events-none bg-[#FAF8F4] dark:bg-[#0B0C0E]"
    >
      {/* Minor architectural graph-paper grid (no plus signs) */}
      <div
        className="absolute inset-0 opacity-70 dark:opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      {/* Major architectural grid lines */}
      <div
        className="absolute inset-0 opacity-80 dark:opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.08) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
    </div>
  )
}
