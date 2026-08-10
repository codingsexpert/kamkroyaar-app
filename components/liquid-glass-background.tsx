"use client"

export function LiquidGlassBackground() {
  return (
    <div className="fixed inset-0 -z-50 pointer-events-none overflow-hidden transform-gpu">
      {/* Hardware-Accelerated Ambient Light Gradients (60 FPS Performance) */}
      <div className="absolute -left-[10%] -top-[10%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(52,211,153,0.18)_0%,transparent_70%)] transform-gpu" />
      <div className="absolute -right-[10%] top-[0%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.18)_0%,transparent_70%)] transform-gpu" />
      <div className="absolute left-[30%] top-[30%] h-[450px] w-[450px] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.15)_0%,transparent_70%)] transform-gpu" />
      <div className="absolute -left-[10%] bottom-[0%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(251,113,133,0.18)_0%,transparent_70%)] transform-gpu" />

      {/* Top 10-Color Spectrum Shimmer Header Bar */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-400 via-cyan-400 via-sky-400 via-indigo-500 via-purple-500 via-pink-400 via-rose-400 to-amber-400 opacity-90" />
    </div>
  )
}

