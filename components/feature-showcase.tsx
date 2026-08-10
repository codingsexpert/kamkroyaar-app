"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Crop,
  Palette,
  PenTool,
  LayoutGrid,
  ImageIcon,
  FileText,
  FileType,
  Layers,
  Scissors,
  Stamp,
  Lock,
  RotateCw,
  Hash,
  Mail,
  GraduationCap,
  Sparkles,
  ExternalLink,
  ChevronDown,
} from "lucide-react"

export interface FeatureDemoItem {
  id: string
  title: string
  subtitle: string
  route: string
  icon: any
  badge: string
  color: string
}

export const builtFeaturesList: FeatureDemoItem[] = [
  {
    id: "ssc-resizer",
    title: "1. SSC Exam Photo & Signature Resizer",
    subtitle: "35KB/15KB presets, touch drag, 2-finger pinch zoom, 4 nudge arrows, eraser brush",
    route: "/ssc-photo-resizer",
    icon: Crop,
    badge: "Govt Essential",
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: "image-upscaler",
    title: "2. AI Image Upscaler & HD Enhancer",
    subtitle: "Enlarge photos 2x, 3x, 4x with high resolution sharpness in-browser",
    route: "/image-upscaler",
    icon: Sparkles,
    badge: "AI HD",
    color: "from-pink-500 to-rose-600",
  },
  {
    id: "pdf-signer",
    title: "3. Digital PDF Signer",
    subtitle: "Calligraphy font signature generator, freehand canvas draw pad & image stamp",
    route: "/sign-pdf",
    icon: PenTool,
    badge: "E-Signature",
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "pdf-organizer",
    title: "4. Drag & Drop PDF Page Organizer",
    subtitle: "Visual thumbnail page reordering, page rotation 90°/180°/270°, page deletion",
    route: "/organize-pdf",
    icon: LayoutGrid,
    badge: "Drag & Drop",
    color: "from-emerald-600 to-teal-700",
  },
  {
    id: "image-compressor",
    title: "5. Compress Image (Target KB)",
    subtitle: "Compress JPG, PNG, WebP to exact target KB/MB in browser with WASM",
    route: "/image-compressor",
    icon: ImageIcon,
    badge: "Fast WASM",
    color: "from-blue-500 to-cyan-600",
  },
  {
    id: "pdf-compressor",
    title: "6. Compress PDF (Target KB)",
    subtitle: "Reduce PDF file size to target KB/MB for form uploads",
    route: "/pdf-compressor",
    icon: FileText,
    badge: "Target KB",
    color: "from-rose-500 to-pink-600",
  },
  {
    id: "convert-image",
    title: "7. Image Converter & Resizer",
    subtitle: "Convert between JPG, PNG, WebP, AVIF & resize custom pixel dimensions",
    route: "/convert-image",
    icon: FileType,
    badge: "Batch Convert",
    color: "from-indigo-500 to-blue-600",
  },
  {
    id: "jpg-to-pdf",
    title: "8. JPG to PDF Converter",
    subtitle: "Combine multiple JPG, PNG images into a clean single PDF document",
    route: "/jpg-to-pdf",
    icon: FileText,
    badge: "PDF Maker",
    color: "from-purple-500 to-indigo-600",
  },
  {
    id: "pdf-to-jpg",
    title: "9. PDF to JPG Converter",
    subtitle: "Extract high-resolution JPG images from every page of your PDF file",
    route: "/pdf-to-jpg",
    icon: ImageIcon,
    badge: "Extract Images",
    color: "from-fuchsia-500 to-pink-600",
  },
  {
    id: "merge-pdf",
    title: "10. Merge PDF Files",
    subtitle: "Combine multiple PDF files into one single organized PDF document",
    route: "/merge-pdf",
    icon: Layers,
    badge: "Popular",
    color: "from-rose-500 via-pink-500 to-red-500",
  },
  {
    id: "split-pdf",
    title: "11. Split PDF Pages",
    subtitle: "Extract specific pages or page ranges (e.g. 1-3, 5, 8) into separate PDFs",
    route: "/split-pdf",
    icon: Scissors,
    badge: "Extract Pages",
    color: "from-purple-600 to-violet-600",
  },
  {
    id: "watermark-pdf",
    title: "12. Watermark PDF",
    subtitle: "Add custom text or image watermark stamps with opacity & rotation control",
    route: "/watermark-pdf",
    icon: Stamp,
    badge: "Stamp / Text",
    color: "from-violet-500 to-purple-600",
  },
  {
    id: "protect-pdf",
    title: "13. Protect & Unlock PDF",
    subtitle: "Encrypt PDF with 256-bit password protection or unlock protected PDFs",
    route: "/protect-pdf",
    icon: Lock,
    badge: "256-bit Lock",
    color: "from-red-500 to-rose-600",
  },
  {
    id: "rotate-pdf",
    title: "14. Rotate PDF Pages",
    subtitle: "Rotate specific PDF pages by 90°, 180°, or 270° clockwise",
    route: "/rotate-pdf",
    icon: RotateCw,
    badge: "Orientation",
    color: "from-sky-500 to-blue-600",
  },
  {
    id: "page-numbers-pdf",
    title: "15. Add PDF Page Numbers",
    subtitle: "Add page numbers (Top/Bottom, Left/Center/Right) to headers/footers",
    route: "/page-numbers-pdf",
    icon: Hash,
    badge: "Page Counters",
    color: "from-teal-600 to-cyan-600",
  },
  {
    id: "contact",
    title: "16. Contact Us Form & Math Captcha",
    subtitle: "Anti-bot math verification challenge (What is X + Y?), real-time input guidance",
    route: "/contact",
    icon: Mail,
    badge: "Contact Form",
    color: "from-emerald-500 to-teal-600",
  },
]

export function FeatureShowcase() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="sticky top-16 z-40 w-full border-b border-emerald-500/30 bg-card/95 backdrop-blur-xl shadow-lg">
      <div className="container mx-auto p-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Feature Showcase:
                </span>
                <span className="inline-flex items-center rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-300">
                  16 Total Built Features
                </span>
              </div>
              <h3 className="text-sm font-black text-foreground">Click Any Feature Below to Test Live</h3>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-1.5 text-xs font-black text-white shadow-md hover:scale-105 transition-all"
          >
            <span>{isOpen ? "Close Showcase Menu" : "⚡ Open All 16 Features Showcase Menu"}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
          </button>
        </div>

        {isOpen && (
          <div className="mt-3 pt-3 border-t border-border/60 grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 max-h-[420px] overflow-y-auto pr-1">
            {builtFeaturesList.map((ft) => {
              const Icon = ft.icon
              return (
                <Link
                  key={ft.id}
                  href={ft.route}
                  onClick={() => setIsOpen(false)}
                  className="group flex items-start gap-2.5 p-3 rounded-xl border border-border/70 bg-card/90 hover:bg-card hover:border-emerald-500/50 hover:shadow-md transition-all"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${ft.color} text-white shadow-xs group-hover:scale-110 transition-transform`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black text-foreground group-hover:text-primary transition-colors truncate">
                        {ft.title}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium line-clamp-1">
                      {ft.subtitle}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
