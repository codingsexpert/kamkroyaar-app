"use client"

import Link from "next/link"
import {
  FileDown,
  ShieldCheck,
  Mail,
} from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-black/[0.06] dark:border-white/10 bg-[#F9F4EA]/95 dark:bg-background/80 pt-12 pb-10">
      <div className="container mx-auto px-4 max-w-6xl space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <FileDown className="h-4.5 w-4.5" />
              </div>
              <span className="text-base font-bold tracking-tight text-foreground">
                Pixl<span className="text-emerald-600 dark:text-emerald-400">Expert</span>
              </span>
            </div>

            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
              Free online PDF and image utilities designed for speed and privacy. Core tools process directly in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href="/contact"
                aria-label="Contact Email"
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-black/[0.05] dark:border-white/10 bg-white dark:bg-card px-3.5 text-xs font-medium text-foreground shadow-[0_6px_18px_rgba(15,23,42,0.06)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(15,23,42,0.10)] transition-all"
              >
                <Mail className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Contact Support</span>
              </Link>
            </div>
          </div>

          {/* 3 Link Columns */}
          <div className="md:col-span-7 grid grid-cols-3 gap-4 sm:gap-8">
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-foreground">PDF Tools</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li><Link href="/merge-pdf" className="hover:text-foreground transition-colors">Merge PDF</Link></li>
                <li><Link href="/split-pdf" className="hover:text-foreground transition-colors">Split PDF</Link></li>
                <li><Link href="/pdf-compressor" className="hover:text-foreground transition-colors">Compress PDF</Link></li>
                <li><Link href="/rotate-pdf" className="hover:text-foreground transition-colors">Rotate PDF</Link></li>
                <li><Link href="/watermark-pdf" className="hover:text-foreground transition-colors">Watermark PDF</Link></li>
                <li><Link href="/sign-pdf" className="hover:text-foreground transition-colors">Sign PDF</Link></li>
                <li><Link href="/protect-pdf" className="hover:text-foreground transition-colors">Protect PDF</Link></li>
                <li><Link href="/unlock-pdf" className="hover:text-foreground transition-colors">Unlock PDF</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-foreground">Image Tools</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li><Link href="/image-compressor" className="hover:text-foreground transition-colors">Compress Image</Link></li>
                <li><Link href="/jpg-to-pdf" className="hover:text-foreground transition-colors">Image to PDF</Link></li>
                <li><Link href="/convert-image" className="hover:text-foreground transition-colors">Convert &amp; Resize</Link></li>
                <li><Link href="/passport-photo-maker" className="hover:text-foreground transition-colors">Passport Photo Maker</Link></li>
                <li><Link href="/ssc-photo-resizer" className="hover:text-foreground transition-colors">SSC Photo Resizer</Link></li>
                <li><Link href="/image-upscaler" className="hover:text-foreground transition-colors">Image Upscaler</Link></li>
                <li><Link href="/image-to-text" className="hover:text-foreground transition-colors">Image to Text (OCR)</Link></li>
                <li><Link href="/pdf-to-word" className="hover:text-foreground transition-colors">PDF &amp; Image Markup</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold text-foreground">Company</h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link></li>
                <li><Link href="/contact" className="hover:text-foreground transition-colors">Contact Us</Link></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© 2026 PixlExpert. All rights reserved.</p>
          <p className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Privacy-first in-browser processing</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
