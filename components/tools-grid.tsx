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
} from "lucide-react"

type CategoryFilter = "all" | "image" | "pdf"

interface ToolItem {
  id: string
  href: string
  title: string
  description: string
  icon: React.ElementType
  category: "image" | "pdf"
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
  },
  {
    id: "split-pdf",
    href: "/split-pdf",
    title: "Split PDF",
    description: "Extract specific pages or page ranges in seconds.",
    icon: Scissors,
    category: "pdf",
  },
  {
    id: "organize-pdf",
    href: "/organize-pdf",
    title: "Organize PDF",
    description: "Reorder pages or remove unwanted PDF pages.",
    icon: LayoutGrid,
    category: "pdf",
  },
  {
    id: "sign-pdf",
    href: "/sign-pdf",
    title: "Sign PDF",
    description: "Draw your electronic signature and place it on a PDF.",
    icon: PenTool,
    category: "pdf",
  },
  {
    id: "pdf-compressor",
    href: "/pdf-compressor",
    title: "Compress PDF",
    description: "Reduce PDF file size to an exact KB or MB target.",
    icon: FileText,
    category: "pdf",
  },
  {
    id: "pdf-to-jpg",
    href: "/pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract high-resolution JPG images from PDF pages.",
    icon: ImageIcon,
    category: "pdf",
  },
  {
    id: "rotate-pdf",
    href: "/rotate-pdf",
    title: "Rotate PDF",
    description: "Rotate PDF pages by 90, 180, or 270 degrees.",
    icon: RotateCw,
    category: "pdf",
  },
  {
    id: "watermark-pdf",
    href: "/watermark-pdf",
    title: "Watermark PDF",
    description: "Stamp custom text watermarks across PDF pages.",
    icon: Stamp,
    category: "pdf",
  },
  {
    id: "page-numbers-pdf",
    href: "/page-numbers-pdf",
    title: "Page Numbers",
    description: "Add automatic page numbers to headers or footers.",
    icon: Hash,
    category: "pdf",
  },
  {
    id: "image-compressor",
    href: "/image-compressor",
    title: "Compress Image",
    description: "Shrink JPG, PNG, and WebP to exact KB/MB limits.",
    icon: ImageIcon,
    category: "image",
  },
  {
    id: "jpg-to-pdf",
    href: "/jpg-to-pdf",
    title: "Image to PDF",
    description: "Convert and combine multiple photos into a clean PDF.",
    icon: FileText,
    category: "image",
  },
  {
    id: "convert-image",
    href: "/convert-image",
    title: "Convert & Resize",
    description: "Convert formats (JPG, PNG, WebP) and dimensions.",
    icon: FileType,
    category: "image",
  },
  {
    id: "passport-photo-cropper",
    href: "/ssc-photo-resizer",
    title: "SSC Photo & Sign Resizer",
    description: "Resize exam photos and signatures to 20–50 KB.",
    icon: GraduationCap,
    category: "image",
  },
  {
    id: "image-upscaler",
    href: "/image-upscaler",
    title: "Image Upscaler",
    description: "Upscale photos 2x, 3x, or 4x with crisp detail.",
    icon: Maximize2,
    category: "image",
  },
  {
    id: "pdf-to-word",
    href: "/pdf-to-word",
    title: "PDF & Image Markup",
    description: "Draw, highlight text, and annotate PDF documents.",
    icon: PenTool,
    category: "pdf",
  },
  {
    id: "protect-pdf",
    href: "/protect-pdf",
    title: "Protect PDF",
    description: "Lock PDFs with strong password encryption.",
    icon: Lock,
    category: "pdf",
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
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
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
          <div className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-1 self-start">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-background text-foreground shadow-2xs"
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
              className="w-full rounded-lg border border-border bg-card pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/60"
            />
          </div>
        </div>

        {/* Clean SaaS Tool Cards */}
        <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.id}
                href={tool.href}
                className="group block h-full"
              >
                <div className="h-full rounded-xl border border-border/70 bg-card/70 backdrop-blur-md p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:bg-card/85 hover:shadow-md hover:shadow-black/[0.03] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground/50 transition-all group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5" />
                    </div>

                    <h3 className="text-sm font-semibold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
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
