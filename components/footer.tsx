"use client"

import { useEffect } from "react"
import { FileDown } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function Footer() {
  const router = useRouter()

  useEffect(() => {
    router.prefetch("/privacy")
    router.prefetch("/terms")
    router.prefetch("/image-compressor")
    router.prefetch("/pdf-compressor")
  }, [router])

  const warmLegalRoutes = () => {
    router.prefetch("/privacy")
    router.prefetch("/terms")
  }

  const warmToolRoutes = () => {
    router.prefetch("/image-compressor")
    router.prefetch("/pdf-compressor")
    router.prefetch("/compress-image-to-100kb")
    router.prefetch("/compress-pdf-to-1mb")
  }

  return (
    <footer className="border-t border-border bg-card/60 py-8 backdrop-blur dark:border-white/8 dark:bg-transparent">
      <div className="container mx-auto px-4">
        <div className="dark-glass-panel rounded-[1.75rem] border border-border/70 bg-card/80 px-5 py-6 shadow-[0_24px_70px_-42px_rgba(22,34,24,0.22)] backdrop-blur dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] dark:shadow-[0_34px_84px_-48px_rgba(0,0,0,0.84)] md:px-6">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary shadow-[0_12px_30px_-18px_oklch(0.55_0.22_145)] dark:shadow-[0_18px_38px_-20px_oklch(0.72_0.19_150/0.6)]">
                <FileDown className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-base font-semibold tracking-[-0.03em] sm:text-lg">
                Pixl<span className="text-primary">Expert</span>
              </span>
            </div>

          <p className="max-w-md text-center text-sm leading-6 text-muted-foreground">
            Private, browser-based file compression for images and PDFs.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <Link
              href="/image-compressor"
              prefetch
              onMouseEnter={warmToolRoutes}
              onTouchStart={warmToolRoutes}
              onFocus={warmToolRoutes}
              className="transition-colors hover:text-foreground"
            >
              Image Compressor
            </Link>
            <Link
              href="/pdf-compressor"
              prefetch
              onMouseEnter={warmToolRoutes}
              onTouchStart={warmToolRoutes}
              onFocus={warmToolRoutes}
              className="transition-colors hover:text-foreground"
            >
              PDF Compressor
            </Link>
            <Link
              href="/privacy"
              prefetch
              onMouseEnter={warmLegalRoutes}
              onTouchStart={warmLegalRoutes}
              onFocus={warmLegalRoutes}
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              prefetch
              onMouseEnter={warmLegalRoutes}
              onTouchStart={warmLegalRoutes}
              onFocus={warmLegalRoutes}
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
          </div>
        </div>

          <div className="mt-5 border-t border-border/70 pt-5">
          <div className="mt-4 text-center text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            <p>100% client-side processing. Your files never leave your device.</p>
            <p className="mt-2 normal-case tracking-normal text-xs text-muted-foreground/90">
              Built by <span className="font-medium text-foreground">Mukesh Singh</span>. Visit the contact section to connect.
            </p>
          </div>
        </div>
        </div>
      </div>
    </footer>
  )
}
