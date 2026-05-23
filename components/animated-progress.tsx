"use client"
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect } from "react"
import { CheckCircle2 } from "lucide-react"

interface AnimatedProgressProps {
  progress: number
  status: "idle" | "compressing" | "done" | "error"
  fileName?: string
}

const progressMessages = [
  { min: 0, max: 15, messages: ["Starting up...", "Preparing your file...", "Getting things ready..."] },
  { min: 15, max: 35, messages: ["Compressing the file...", "Reducing file size...", "Processing the content..."] },
  { min: 35, max: 55, messages: ["Making progress...", "Optimizing the file...", "Working through the data..."] },
  { min: 55, max: 75, messages: ["More than halfway there...", "Still working...", "Getting closer..."] },
  { min: 75, max: 90, messages: ["Almost there...", "Applying final optimizations...", "Just a little longer..."] },
  { min: 90, max: 99, messages: ["Finishing up...", "Wrapping things up...", "Almost done..."] },
]

function getProgressMessage(progress: number): string {
  const range = progressMessages.find((r) => progress >= r.min && progress < r.max)
  if (!range) return "Processing..."
  return range.messages[Math.floor(Math.random() * range.messages.length)]
}

export function AnimatedProgress({ progress, status, fileName }: AnimatedProgressProps) {
  void fileName
  const [message, setMessage] = useState("")
  const [displayProgress, setDisplayProgress] = useState(0)

  // Smooth progress animation
  useEffect(() => {
    if (status === "compressing") {
      const timer = setInterval(() => {
        setDisplayProgress((prev) => {
          if (prev < progress) {
            return Math.min(prev + 1, progress)
          }
          return prev
        })
      }, 30)
      return () => clearInterval(timer)
    } else if (status === "done") {
      setDisplayProgress(100)
    } else {
      setDisplayProgress(0)
    }
  }, [progress, status])

  // Update message periodically
  useEffect(() => {
    if (status === "compressing") {
      setMessage(getProgressMessage(displayProgress))
      const timer = setInterval(() => {
        setMessage(getProgressMessage(displayProgress))
      }, 2000)
      return () => clearInterval(timer)
    }
  }, [status, displayProgress])

  if (status === "idle") return null

  if (status === "done") {
    return (
      <div className="mt-3 animate-fade-in-up">
        <div className="flex items-center gap-2">
          <div className="animate-success-pop">
            <CheckCircle2 className="h-5 w-5 text-primary" />
          </div>
          <span className="text-sm font-medium text-primary">Done!</span>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-2 animate-fade-in-up">
      {/* Progress Bar Container */}
      <div className="relative h-3 w-full overflow-hidden rounded-full bg-muted">
        {/* Animated Background */}
        <div
          className="absolute inset-0 h-full bg-primary transition-all duration-300 ease-out animate-progress-stripe"
          style={{ width: `${displayProgress}%` }}
        />
        {/* Shimmer overlay */}
        <div
          className="absolute inset-0 h-full progress-gradient transition-all duration-300"
          style={{ width: `${displayProgress}%` }}
        />
      </div>

      {/* Progress Info */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground animate-fade-in-up">{message}</span>
        <span className="font-mono font-medium text-primary animate-count-up">
          {displayProgress}%
        </span>
      </div>
    </div>
  )
}

// File squeeze animation component
export function FileSqueeze({ isActive }: { isActive: boolean }) {
  if (!isActive) return null

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
      <div className="flex flex-col items-center gap-2">
        <div className="relative">
          {/* Animated file icon */}
          <div className="w-12 h-16 border-2 border-primary rounded animate-squeeze">
            <div className="w-full h-full bg-primary/10" />
          </div>
          {/* Particles */}
          <div className="absolute -right-2 top-1/4 w-1 h-1 bg-primary rounded-full animate-ping" />
          <div className="absolute -left-2 top-1/2 w-1 h-1 bg-primary rounded-full animate-ping delay-100" />
          <div className="absolute -right-1 top-3/4 w-1 h-1 bg-primary rounded-full animate-ping delay-200" />
        </div>
        <span className="text-xs text-muted-foreground animate-pulse">Squeezing...</span>
      </div>
    </div>
  )
}

// Success confetti burst (simple version)
export function SuccessBurst({ show }: { show: boolean }) {
  if (!show) return null

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-primary rounded-full"
          style={{
            left: "50%",
            top: "50%",
            transform: `rotate(${i * 45}deg) translateY(-30px)`,
            animation: `success-pop 0.5s ease-out ${i * 0.05}s forwards`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  )
}
