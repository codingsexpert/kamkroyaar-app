"use client"

import Link from "next/link"
import {
  FileDown,
  ShieldCheck,
  Mail,
} from "lucide-react"

// Professional Official Brand SVG Icons (Exact match to screenshot 1)
function LinkedInIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.75a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9z" />
    </svg>
  )
}

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  )
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  )
}

function XTwitterIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function DiscordIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-transparent pt-8 pb-10">
      <div className="container mx-auto px-4 max-w-4xl space-y-8">
        {/* Top Card: Verified 100% Client-Side Privacy (Ultra-Modern Liquid Glass) */}
        <div className="group rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 dark:from-emerald-950/40 dark:via-teal-950/40 dark:to-cyan-950/40 p-5 sm:p-6 backdrop-blur-2xl flex items-start sm:items-center gap-4 sm:gap-5 shadow-xl shadow-emerald-500/5 hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300">
          <div className="flex h-12 sm:h-13 w-12 sm:w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/25 ring-4 ring-emerald-500/15 group-hover:scale-105 transition-transform duration-300">
            <ShieldCheck className="h-6.5 w-6.5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base sm:text-lg font-black tracking-tight bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-300 bg-clip-text text-transparent">
                Verified 100% Client-Side Privacy
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Zero Data Upload
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              Your documents never touch external servers or third-party databases. Inspect Network tab anytime to verify 0 upload requests!
            </p>
          </div>
        </div>

        {/* Brand Section & Social Icons (Screenshot 1 exact match) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 text-white shadow-md">
              <FileDown className="h-5.5 w-5.5" />
            </div>
            <span className="text-xl font-black tracking-tight text-foreground">
              Pixl<span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Expert</span>
            </span>
          </div>

          <p className="text-xs text-muted-foreground font-medium max-w-lg leading-relaxed">
            Free online PDF &amp; image tools. 100% browser-based – your files never leave your device.
          </p>

          {/* FOLLOW US Row with Professional Official Brand Icon Badges */}
          <div className="space-y-2 pt-1">
            <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              FOLLOW US
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <LinkedInIcon className="h-3 w-3" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <GithubIcon className="h-3 w-3" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <InstagramIcon className="h-3 w-3" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X / Twitter"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <XTwitterIcon className="h-3 w-3" />
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Discord"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <DiscordIcon className="h-3 w-3" />
              </a>
              <Link
                href="/contact"
                aria-label="Contact Email"
                className="flex h-6.5 w-6.5 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-border/70 bg-card text-foreground hover:bg-emerald-500 hover:text-white hover:border-emerald-500 transition-all shadow-2xs"
              >
                <Mail className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* 3 Link Columns (Ultra-Compact Micro Text & Micro Spacing) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-6 pt-4 border-t border-border/40">
          {/* Column 1: PDF TOOLS */}
          <div className="space-y-1.5">
            <h4 className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-foreground">PDF TOOLS</h4>
            <ul className="space-y-1 text-[10px] sm:text-[11px] text-muted-foreground font-medium leading-tight">
              <li><Link href="/merge-pdf" className="hover:text-foreground transition-colors">Merge PDF</Link></li>
              <li><Link href="/split-pdf" className="hover:text-foreground transition-colors">Split PDF</Link></li>
              <li><Link href="/pdf-compressor" className="hover:text-foreground transition-colors">Compress PDF</Link></li>
              <li><Link href="/rotate-pdf" className="hover:text-foreground transition-colors">Rotate PDF</Link></li>
              <li><Link href="/watermark-pdf" className="hover:text-foreground transition-colors">Watermark PDF</Link></li>
              <li><Link href="/sign-pdf" className="hover:text-foreground transition-colors">Sign PDF</Link></li>
            </ul>
          </div>

          {/* Column 2: IMAGE TOOLS */}
          <div className="space-y-1.5">
            <h4 className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-foreground">IMAGE TOOLS</h4>
            <ul className="space-y-1 text-[10px] sm:text-[11px] text-muted-foreground font-medium leading-tight">
              <li><Link href="/image-compressor" className="hover:text-foreground transition-colors">Compress Image</Link></li>
              <li><Link href="/jpg-to-pdf" className="hover:text-foreground transition-colors">Image to PDF</Link></li>
              <li><Link href="/convert-image" className="hover:text-foreground transition-colors">Convert &amp; Resize</Link></li>
              <li><Link href="/ssc-photo-resizer" className="hover:text-foreground transition-colors">Passport Photo</Link></li>
              <li><Link href="/image-upscaler" className="hover:text-foreground transition-colors">AI Image Upscaler</Link></li>
              <li><Link href="/pdf-to-word" className="hover:text-foreground transition-colors">PDF &amp; Image Markup Studio</Link></li>
              <li><Link href="/ssc-photo-resizer" className="hover:text-foreground transition-colors">SSC Photo Resizer</Link></li>
            </ul>
          </div>

          {/* Column 3: COMPANY */}
          <div className="space-y-1.5">
            <h4 className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-foreground">COMPANY</h4>
            <ul className="space-y-1 text-[10px] sm:text-[11px] text-muted-foreground font-medium leading-tight">
              <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms of Use</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors font-bold text-primary">Contact Us</Link></li>
            </ul>
          </div>
        </div>

        {/* Copyright & Privacy Banner (Screenshot 1 exact match) */}
        <div className="pt-6 border-t border-border/40 text-center space-y-1.5">
          <p className="text-xs text-muted-foreground font-medium">
            © 2026 <strong className="text-foreground font-black">PixlExpert</strong>. All rights reserved.
          </p>
          <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground text-center">
            100% IN-BROWSER PRIVACY • FILES NEVER UPLOADED
          </div>
        </div>
      </div>
    </footer>
  )
}
