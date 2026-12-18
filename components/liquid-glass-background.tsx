"use client"

export function LiquidGlassBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#FAF8F4] dark:bg-[#0B0C0E]"
    >
      {/* Minor architectural graph-paper grid (no plus signs) */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.055) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      {/* Major architectural grid lines */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.11) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      {/* Dark mode subtle grid */}
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 255, 255, 0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.07) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
    </div>
  )
}
