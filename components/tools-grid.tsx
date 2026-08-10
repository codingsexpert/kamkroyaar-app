"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Layers,
  Scissors,
  LayoutGrid,
  PenTool,
  FileText,
  ImageIcon,
  RotateCw,
  Stamp,
  Hash,
  FileType,
  Palette,
  GraduationCap,
  Lock,
  ScanText,
  Maximize2,
  Edit3,
  Highlighter,
  ArrowRight,
  Sparkles,
} from "lucide-react"

type CategoryFilter = "all" | "image" | "pdf"

interface ToolItem {
  id: string
  href: string
  title: string
  description: string
  icon: React.ElementType
  category: "image" | "pdf" | "govt" | "security"
  iconBg: string
  badge: string
  badgeBg: string
  glassBorder: string
}

const categories: Array<{ id: CategoryFilter; label: string; icon: any }> = [
  { id: "all", label: "All Tools", icon: Sparkles },
  { id: "image", label: "Image Tools", icon: ImageIcon },
  { id: "pdf", label: "PDF Tools", icon: FileText },
]

const allTools: ToolItem[] = [
  {
    id: "merge-pdf",
    href: "/merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into one organized PDF.",
    icon: Layers,
    category: "pdf",
    iconBg: "bg-emerald-500 text-white shadow-sm",
    badge: "POPULAR",
    badgeBg: "bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-500/30",
    glassBorder: "hover:border-emerald-400/80 hover:shadow-emerald-500/20",
  },
  {
    id: "split-pdf",
    href: "/split-pdf",
    title: "Split PDF",
    description: "Extract specific pages or page ranges easily.",
    icon: Scissors,
    category: "pdf",
    iconBg: "bg-cyan-500 text-white shadow-sm",
    badge: "INSTANT",
    badgeBg: "bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border-cyan-500/30",
    glassBorder: "hover:border-cyan-400/80 hover:shadow-cyan-500/20",
  },
  {
    id: "organize-pdf",
    href: "/organize-pdf",
    title: "Organize PDF",
    description: "Reorder pages or delete unwanted PDF pages.",
    icon: LayoutGrid,
    category: "pdf",
    iconBg: "bg-blue-500 text-white shadow-sm",
    badge: "REORDER",
    badgeBg: "bg-blue-500/20 text-blue-800 dark:text-blue-300 border-blue-500/30",
    glassBorder: "hover:border-blue-400/80 hover:shadow-blue-500/20",
  },
  {
    id: "sign-pdf",
    href: "/sign-pdf",
    title: "Sign PDF",
    description: "Draw electronic signature and stamp onto PDF.",
    icon: PenTool,
    category: "pdf",
    iconBg: "bg-purple-500 text-white shadow-sm",
    badge: "E-SIGN",
    badgeBg: "bg-purple-500/20 text-purple-800 dark:text-purple-300 border-purple-500/30",
    glassBorder: "hover:border-purple-400/80 hover:shadow-purple-500/20",
  },
  {
    id: "pdf-compressor",
    href: "/pdf-compressor",
    title: "Compress PDF",
    description: "Reduce PDF document size to target KB/MB limit.",
    icon: FileText,
    category: "pdf",
    iconBg: "bg-rose-500 text-white shadow-sm",
    badge: "UP TO 100MB",
    badgeBg: "bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/30",
    glassBorder: "hover:border-rose-400/80 hover:shadow-rose-500/20",
  },
  {
    id: "pdf-to-jpg",
    href: "/pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract high-res JPG images from every PDF page.",
    icon: ImageIcon,
    category: "pdf",
    iconBg: "bg-teal-500 text-white shadow-sm",
    badge: "HIGH RES",
    badgeBg: "bg-teal-500/20 text-teal-800 dark:text-teal-300 border-teal-500/30",
    glassBorder: "hover:border-teal-400/80 hover:shadow-teal-500/20",
  },
  {
    id: "rotate-pdf",
    href: "/rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate PDF pages by 90°, 180°, or 270° in seconds.",
    icon: RotateCw,
    category: "pdf",
    iconBg: "bg-indigo-500 text-white shadow-sm",
    badge: "INSTANT",
    badgeBg: "bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border-indigo-500/30",
    glassBorder: "hover:border-indigo-400/80 hover:shadow-indigo-500/20",
  },
  {
    id: "watermark-pdf",
    href: "/watermark-pdf",
    title: "Watermark PDF",
    description: "Stamp custom text markers or confidential badges.",
    icon: Stamp,
    category: "pdf",
    iconBg: "bg-pink-500 text-white shadow-sm",
    badge: "STAMP",
    badgeBg: "bg-pink-500/20 text-pink-800 dark:text-pink-300 border-pink-500/30",
    glassBorder: "hover:border-pink-400/80 hover:shadow-pink-500/20",
  },
  {
    id: "page-numbers-pdf",
    href: "/page-numbers-pdf",
    title: "Page Numbers",
    description: "Add automatic page numbers to headers/footers.",
    icon: Hash,
    category: "pdf",
    iconBg: "bg-teal-600 text-white shadow-sm",
    badge: "FOOTER",
    badgeBg: "bg-teal-600/20 text-teal-800 dark:text-teal-300 border-teal-600/30",
    glassBorder: "hover:border-teal-400/80 hover:shadow-teal-500/20",
  },
  {
    id: "image-compressor",
    href: "/image-compressor",
    title: "Compress Image",
    description: "Reduce JPG, PNG, WebP size with instant Govt KB limits.",
    icon: ImageIcon,
    category: "image",
    iconBg: "bg-fuchsia-500 text-white shadow-sm",
    badge: "MOST USED",
    badgeBg: "bg-fuchsia-500/20 text-fuchsia-800 dark:text-fuchsia-300 border-fuchsia-500/30",
    glassBorder: "hover:border-fuchsia-400/80 hover:shadow-fuchsia-500/20",
  },
  {
    id: "jpg-to-pdf",
    href: "/jpg-to-pdf",
    title: "Image to PDF",
    description: "Combine multiple photos into 1 clean PDF document.",
    icon: FileText,
    category: "image",
    iconBg: "bg-violet-500 text-white shadow-sm",
    badge: "A4 / LETTER",
    badgeBg: "bg-violet-500/20 text-violet-800 dark:text-violet-300 border-violet-500/30",
    glassBorder: "hover:border-violet-400/80 hover:shadow-violet-500/20",
  },
  {
    id: "convert-image",
    href: "/convert-image",
    title: "Convert & Resize",
    description: "Batch convert formats (JPG, PNG, WebP) & dimensions.",
    icon: FileType,
    category: "image",
    iconBg: "bg-rose-500 text-white shadow-sm",
    badge: "BATCH",
    badgeBg: "bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/30",
    glassBorder: "hover:border-rose-400/80 hover:shadow-rose-500/20",
  },
  {
    id: "passport-photo-cropper",
    href: "/ssc-photo-resizer",
    title: "SSC Photo & Sign Resizer",
    description: "Crop photo & signature for SSC CGL/CHSL 20-50KB.",
    icon: GraduationCap,
    category: "image",
    iconBg: "bg-purple-600 text-white shadow-sm",
    badge: "SSC 2026",
    badgeBg: "bg-purple-600/20 text-purple-800 dark:text-purple-300 border-purple-600/30",
    glassBorder: "hover:border-purple-400/80 hover:shadow-purple-500/20",
  },
  {
    id: "image-upscaler",
    href: "/image-upscaler",
    title: "AI Image Upscaler & HD",
    description: "Enlarge photos 2x, 3x, 4x with sharp HD resolution.",
    icon: Maximize2,
    category: "image",
    iconBg: "bg-pink-600 text-white shadow-sm",
    badge: "AI HD",
    badgeBg: "bg-pink-600/20 text-pink-800 dark:text-pink-300 border-pink-600/30",
    glassBorder: "hover:border-pink-400/80 hover:shadow-pink-500/20",
  },
  {
    id: "pdf-to-word",
    href: "/pdf-to-word",
    title: "PDF & Image Markup Studio",
    description: "Draw freehand loops, highlight text & annotate PDFs.",
    icon: PenTool,
    category: "pdf",
    iconBg: "bg-rose-500 text-white shadow-sm font-black",
    badge: "MARKUP TOOL",
    badgeBg: "bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-500/30",
    glassBorder: "hover:border-rose-400/80 hover:shadow-rose-500/20",
  },
  {
    id: "protect-pdf",
    href: "/protect-pdf",
    title: "Protect PDF",
    description: "Encrypt PDF with strong 256-bit password protection.",
    icon: Lock,
    category: "pdf",
    iconBg: "bg-rose-600 text-white shadow-sm",
    badge: "SECURITY",
    badgeBg: "bg-rose-600/20 text-rose-800 dark:text-rose-300 border-rose-600/30",
    glassBorder: "hover:border-rose-400/80 hover:shadow-rose-500/20",
  },
]

export function ToolsGrid() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all")

  const filteredTools =
    activeCategory === "all"
      ? allTools
      : allTools.filter((t) => {
        if (activeCategory === "image") return t.category === "image"
        if (activeCategory === "pdf") return t.category === "pdf"
        return true
      })

  return (
    <section id="tools" className="py-6 md:py-10 relative overflow-hidden bg-transparent">
      <div className="container mx-auto px-3 sm:px-5 max-w-7xl">
        {/* Category Filter Buttons Bar (Liquid Glass Style) */}
        <div className="flex flex-wrap items-center justify-start sm:justify-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon
            const isActive = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                onMouseEnter={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-black transition-all duration-300 shrink-0 cursor-pointer ${isActive
                    ? "bg-gradient-to-r from-pink-100/80 via-rose-100/80 to-amber-100/80 dark:from-rose-950/60 dark:to-amber-950/60 text-foreground shadow-xs scale-[1.02] border border-pink-300/50 dark:border-pink-700/40 backdrop-blur-xl"
                    : "border border-white/60 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl text-foreground hover:bg-white/60 dark:hover:bg-slate-900/60 shadow-xs"
                  }`}
              >
                <Icon className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                <span>{cat.label}</span>
              </button>
            )
          })}
        </div>

        {/* ULTRA-CLEAN LIQUID GLASS TOOL CARDS WITH CHATGPT-STYLE SEQUENTIAL STREAMING */}
        <div key={activeCategory} className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool, index) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group block h-full animate-card-stream cursor-pointer"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Frosted Liquid Glass Card Container */}
                <div className={`h-full rounded-2xl border border-white/70 dark:border-white/15 bg-white/45 dark:bg-slate-900/45 p-3.5 sm:p-4.5 shadow-md shadow-black/5 backdrop-blur-2xl transition-all duration-300 hover:bg-white/65 dark:hover:bg-slate-900/65 hover:shadow-xl hover:-translate-y-1 ${tool.glassBorder} flex flex-col justify-between`}>
                  <div className="space-y-2.5">
                    {/* Header: Circle Icon (Left) & Badge Pill (Right) */}
                    <div className="flex items-center justify-between">
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${tool.iconBg} transition-transform duration-300 group-hover:scale-105`}>
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <span className={`inline-flex items-center rounded-full border ${tool.badgeBg} backdrop-blur-md px-2 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider`}>
                        {tool.badge}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-xs sm:text-sm font-black text-foreground group-hover:text-primary transition-colors leading-snug">
                        {tool.title}
                      </h3>
                      <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground leading-relaxed font-medium line-clamp-2">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Open Tool Link */}
                  <div className="pt-2.5 mt-2 border-t border-white/40 dark:border-white/10 flex items-center justify-between text-[11px] sm:text-xs font-black text-emerald-600 dark:text-emerald-400">
                    <span>Open Tool</span>
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/15 backdrop-blur-md transition-transform group-hover:translate-x-1">
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
