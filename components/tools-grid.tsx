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
  GraduationCap,
  Lock,
  Maximize2,
  ArrowRight,
  Search,
  Unlock,
  ScanText,
  Crop,
} from "lucide-react"

type CategoryFilter = "all" | "image" | "pdf"
type IconTone = "emerald" | "sky" | "indigo" | "amber" | "rose"

interface ToolItem {
  id: string
  href: string
  title: string
  description: string
  icon: React.ElementType
  category: "image" | "pdf"
  tone: IconTone
}

const toneClasses: Record<IconTone, string> = {
  emerald:
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/25 group-hover:bg-emerald-500 group-hover:text-white group-hover:ring-emerald-500",
  sky: "bg-sky-500/15 text-sky-600 dark:text-sky-400 ring-1 ring-sky-500/25 group-hover:bg-sky-500 group-hover:text-white group-hover:ring-sky-500",
  indigo:
    "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 ring-1 ring-indigo-500/25 group-hover:bg-indigo-500 group-hover:text-white group-hover:ring-indigo-500",
  amber:
    "bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-1 ring-amber-500/25 group-hover:bg-amber-500 group-hover:text-white group-hover:ring-amber-500",
  rose: "bg-rose-500/15 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/25 group-hover:bg-rose-500 group-hover:text-white group-hover:ring-rose-500",
}

const categories: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All Tools" },
  { id: "pdf", label: "PDF Tools" },
  { id: "image", label: "Image Tools" },
]

const allTools: ToolItem[] = [
  {
    id: "merge-pdf",
    href: "/merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into one organized document.",
    icon: Layers,
    category: "pdf",
    tone: "sky",
  },
  {
    id: "split-pdf",
    href: "/split-pdf",
    title: "Split PDF",
    description: "Extract specific pages or page ranges in seconds.",
    icon: Scissors,
    category: "pdf",
    tone: "sky",
  },
  {
    id: "organize-pdf",
    href: "/organize-pdf",
    title: "Organize PDF",
    description: "Reorder pages or remove unwanted PDF pages.",
    icon: LayoutGrid,
    category: "pdf",
    tone: "sky",
  },
  {
    id: "sign-pdf",
    href: "/sign-pdf",
    title: "Sign PDF",
    description: "Draw your electronic signature and place it on a PDF.",
    icon: PenTool,
    category: "pdf",
    tone: "indigo",
  },
  {
    id: "pdf-compressor",
    href: "/pdf-compressor",
    title: "Compress PDF",
    description: "Reduce PDF file size to an exact KB or MB target.",
    icon: FileText,
    category: "pdf",
    tone: "emerald",
  },
  {
    id: "pdf-to-jpg",
    href: "/pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract high-resolution JPG images from PDF pages.",
    icon: ImageIcon,
    category: "pdf",
    tone: "amber",
  },
  {
    id: "rotate-pdf",
    href: "/rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate PDF pages by 90, 180, or 270 degrees.",
    icon: RotateCw,
    category: "pdf",
    tone: "sky",
  },
  {
    id: "watermark-pdf",
    href: "/watermark-pdf",
    title: "Watermark PDF",
    description: "Stamp custom text watermarks across PDF pages.",
    icon: Stamp,
    category: "pdf",
    tone: "indigo",
  },
  {
    id: "page-numbers-pdf",
    href: "/page-numbers-pdf",
    title: "Page Numbers",
    description: "Add automatic page numbers to headers or footers.",
    icon: Hash,
    category: "pdf",
    tone: "indigo",
  },
  {
    id: "image-compressor",
    href: "/image-compressor",
    title: "Compress Image",
    description: "Shrink JPG, PNG, and WebP to exact KB/MB limits.",
    icon: ImageIcon,
    category: "image",
    tone: "emerald",
  },
  {
    id: "jpg-to-pdf",
    href: "/jpg-to-pdf",
    title: "Image to PDF",
    description: "Convert and combine multiple photos into a clean PDF.",
    icon: FileText,
    category: "image",
    tone: "amber",
  },
  {
    id: "convert-image",
    href: "/convert-image",
    title: "Convert & Resize",
    description: "Convert formats (JPG, PNG, WebP) and dimensions.",
    icon: FileType,
    category: "image",
    tone: "amber",
  },
  {
    id: "passport-photo-cropper",
    href: "/ssc-photo-resizer",
    title: "SSC Photo & Sign Resizer",
    description: "Resize exam photos and signatures to 20–50 KB.",
    icon: GraduationCap,
    category: "image",
    tone: "amber",
  },
  {
    id: "image-upscaler",
    href: "/image-upscaler",
    title: "Image Upscaler",
    description: "Upscale photos 2x, 3x, or 4x with crisp detail.",
    icon: Maximize2,
    category: "image",
    tone: "emerald",
  },
  {
    id: "pdf-to-word",
    href: "/pdf-to-word",
    title: "PDF & Image Markup",
    description: "Draw, highlight text, and annotate PDF documents.",
    icon: PenTool,
    category: "pdf",
    tone: "indigo",
  },
  {
    id: "protect-pdf",
    href: "/protect-pdf",
    title: "Protect PDF",
    description: "Lock PDFs with strong password encryption.",
    icon: Lock,
    category: "pdf",
    tone: "rose",
  },
  {
    id: "unlock-pdf",
    href: "/unlock-pdf",
    title: "Unlock PDF",
    description: "Remove password restrictions from PDF files.",
    icon: Unlock,
    category: "pdf",
    tone: "rose",
  },
  {
    id: "passport-photo-maker",
    href: "/passport-photo-maker",
    title: "Passport Photo Maker",
    description: "Create standard passport-size photos and sheets.",
    icon: Crop,
    category: "image",
    tone: "amber",
  },
  {
    id: "image-to-text",
    href: "/image-to-text",
    title: "Image to Text (OCR)",
    description: "Extract editable text from images in your browser.",
    icon: ScanText,
    category: "image",
    tone: "indigo",
  },
]

export function ToolsGrid() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all")
  const [query, setQuery] = useState("")

  const normalizedQuery = query.trim().toLowerCase()
  const filteredTools = allTools.filter((tool) => {
    const matchesCategory = activeCategory === "all" || tool.category === activeCategory
    const matchesQuery =
      !normalizedQuery ||
      tool.title.toLowerCase().includes(normalizedQuery) ||
      tool.description.toLowerCase().includes(normalizedQuery)
    return matchesCategory && matchesQuery
  })

  return (
    <section id="tools" className="py-8 md:py-12 border-t border-border/60">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
              Toolkit
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              All PDF &amp; Image Tools
            </h2>
          </div>
          <p className="text-xs text-muted-foreground font-mono">
            {filteredTools.length} of {allTools.length} tools
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          <div className="inline-flex items-center rounded-lg border border-border/80 bg-card/85 p-1 self-start">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools..."
              aria-label="Search tools"
              className="w-full rounded-lg border border-border/80 bg-card/85 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/60"
            />
          </div>
        </div>

        {/* Optimized 60fps Tool Cards with Curated Semantic Icon Colors */}
        <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group block h-full"
              >
                <div className="h-full rounded-xl border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-4 shadow-[0_6px_20px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-200 ${toneClasses[tool.tone]}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/40 transition-all group-hover:text-emerald-500 group-hover:translate-x-0.5" />
                    </div>

                    <h3 className="text-sm font-semibold text-foreground transition-colors">
                      {tool.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {tool.description}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {filteredTools.length === 0 && (
          <div className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            No tools matched &ldquo;{query}&rdquo;.
          </div>
        )}
      </div>
    </section>
  )
}
