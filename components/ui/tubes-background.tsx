"use client"

import React, { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

const randomColors = (count: number) =>
  new Array(count)
    .fill(0)
    .map(
      () =>
        "#" +
        Math.floor(Math.random() * 16777215)
          .toString(16)
          .padStart(6, "0")
    )

interface TubesInstance {
  tubes: {
    setColors: (colors: string[]) => void
    setLightsColors: (colors: string[]) => void
  }
  dispose?: () => void
}

export interface TubesBackgroundProps {
  children?: React.ReactNode
  className?: string
  enableClickInteraction?: boolean
  initialColors?: [string, string, string]
  initialLightColors?: [string, string, string, string]
}

const TUBES_MODULE_URL =
  "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js"

export function TubesBackground({
  children,
  className,
  enableClickInteraction = true,
  initialColors = ["#10b981", "#34d399", "#059669"],
  initialLightColors = ["#10b981", "#6ee7b7", "#38bdf8", "#a7f3d0"],
}: TubesBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tubesRef = useRef<TubesInstance | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }

    let mounted = true

    const initTubes = async () => {
      if (!canvasRef.current) return
      try {
        const dynamicImport = new Function("url", "return import(url)") as (
          url: string
        ) => Promise<{
          default: (
            canvas: HTMLCanvasElement,
            options: Record<string, unknown>
          ) => TubesInstance
        }>

        const mod = await dynamicImport(TUBES_MODULE_URL)
        if (!mounted || !canvasRef.current) return

        const app = mod.default(canvasRef.current, {
          tubes: {
            colors: initialColors,
            lights: {
              intensity: 200,
              colors: initialLightColors,
            },
          },
        })

        tubesRef.current = app
        setIsLoaded(true)
      } catch (error) {
        console.error("Failed to load TubesCursor:", error)
      }
    }

    initTubes()

    return () => {
      mounted = false
      tubesRef.current?.dispose?.()
      tubesRef.current = null
    }
  }, [initialColors, initialLightColors])

  useEffect(() => {
    if (!enableClickInteraction) return
    const onWindowClick = () => {
      if (!tubesRef.current) return
      tubesRef.current.tubes.setColors(randomColors(3))
      tubesRef.current.tubes.setLightsColors(randomColors(4))
    }
    window.addEventListener("click", onWindowClick)
    return () => window.removeEventListener("click", onWindowClick)
  }, [enableClickInteraction])

  return (
    <div
      className={cn(
        "relative w-full h-full overflow-hidden bg-zinc-950",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        data-loaded={isLoaded}
        className="absolute inset-0 w-full h-full block"
        style={{ touchAction: "none" }}
      />
      <div className="relative z-10 w-full h-full pointer-events-none">
        {children}
      </div>
    </div>
  )
}

export default TubesBackground
