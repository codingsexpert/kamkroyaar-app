"use client"

import { useState } from "react"
import Link from "next/link"
import {
  FileDown,
  Menu,
  Moon,
  Sun,
  ChevronDown,
  ChevronRight,
  ImageIcon,
  FileText,
  Layers,
  Scissors,
  FileType,
  Crop,
  Sparkles,
  Lock,
  GraduationCap,
  RotateCw,
  Stamp,
  Hash,
  LayoutGrid,
  PenTool,
  Edit3,
  Highlighter,
  Palette,
  X,
  Home as HomeIcon,
  Mail,
  Shield,
} from "lucide-react"
import { AuthModal } from "@/components/auth-modal"
import { useTheme } from "next-themes"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"

const imageToolsList = [
  {
    href: "/image-compressor",
    title: "Compress Image",
    description: "Reduce JPG, PNG, WebP size to target KB/MB",
    icon: ImageIcon,
    iconBg: "bg-gradient-to-tr from-fuchsia-500 to-pink-500 text-white shadow-xs",
  },
  {
    href: "/jpg-to-pdf",
    title: "Image to PDF",
    description: "Combine multiple photos into 1 clean PDF file",
    icon: FileText,
    iconBg: "bg-gradient-to-tr from-violet-500 to-purple-500 text-white shadow-xs",
  },
  {
    href: "/convert-image",
    title: "Convert & Resize",
    description: "Convert formats & custom px dimensions",
    icon: FileType,
    iconBg: "bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-xs",
  },
  {
    href: "/ssc-photo-resizer",
    title: "Passport Photo Cropper",
    description: "Crop photo & sign for SSC/UPSC/Bank",
    icon: Crop,
    iconBg: "bg-gradient-to-tr from-cyan-500 to-blue-500 text-white shadow-xs",
  },
  {
    href: "/image-upscaler",
    title: "AI Image Upscaler & HD",
    description: "Enlarge photos 2x, 3x, 4x with sharp HD clarity",
    icon: Sparkles,
    iconBg: "bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-xs",
  },
  {
    href: "/pdf-to-word",
    title: "PDF & Image Markup Studio",
    description: "Draw freehand loops, highlight text & annotate PDFs",
    icon: PenTool,
    iconBg: "bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-xs font-black",
  },
  {
    href: "/ssc-photo-resizer",
    title: "SSC Photo & Sign Resizer",
    description: "Dedicated 20-50KB portal photo resizer",
    icon: GraduationCap,
    iconBg: "bg-gradient-to-tr from-purple-600 to-violet-600 text-white shadow-xs",
  },
]

const pdfToolsList = [
  {
    href: "/pdf-compressor",
    title: "Compress PDF",
    description: "Reduce PDF document size for form uploads",
    icon: FileText,
    iconBg: "bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-xs",
  },
  {
    href: "/pdf-to-jpg",
    title: "PDF to JPG",
    description: "Extract high-resolution JPG images from every page",
    icon: ImageIcon,
    iconBg: "bg-gradient-to-tr from-teal-500 to-emerald-500 text-white shadow-xs",
  },
  {
    href: "/merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into one single PDF",
    icon: Layers,
    iconBg: "bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-xs",
  },
  {
    href: "/split-pdf",
    title: "Split PDF",
    description: "Extract specific pages or page ranges from PDF",
    icon: Scissors,
    iconBg: "bg-gradient-to-tr from-cyan-500 to-blue-500 text-white shadow-xs",
  },
  {
    href: "/organize-pdf",
    title: "Organize PDF",
    description: "Reorder pages or delete unwanted pages from PDF",
    icon: LayoutGrid,
    iconBg: "bg-gradient-to-tr from-blue-500 to-indigo-500 text-white shadow-xs",
  },
  {
    href: "/sign-pdf",
    title: "Sign PDF",
    description: "Draw electronic signature and stamp onto PDF",
    icon: PenTool,
    iconBg: "bg-gradient-to-tr from-purple-500 to-violet-500 text-white shadow-xs",
  },
  {
    href: "/rotate-pdf",
    title: "Rotate PDF Pages",
    description: "Rotate pages 90°, 180°, 270° in seconds",
    icon: RotateCw,
    iconBg: "bg-gradient-to-tr from-indigo-500 to-sky-500 text-white shadow-xs",
  },
  {
    href: "/watermark-pdf",
    title: "Watermark PDF",
    description: "Stamp custom text markers or confidential badges",
    icon: Stamp,
    iconBg: "bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-xs",
  },
  {
    href: "/page-numbers-pdf",
    title: "Add Page Numbers",
    description: "Add Page N of M numbers to headers/footers",
    icon: Hash,
    iconBg: "bg-gradient-to-tr from-teal-600 to-cyan-600 text-white shadow-xs",
  },
  {
    href: "/protect-pdf",
    title: "Protect & Unlock PDF",
    description: "Encrypt PDF with password or unlock protected files",
    icon: Lock,
    iconBg: "bg-gradient-to-tr from-rose-600 to-red-600 text-white shadow-xs",
  },
]

export function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-md transition-colors transform-gpu">
      <div className="container mx-auto flex h-16 items-center justify-between px-3 sm:px-6">
        {/* Left: Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 text-white shadow-md transition-transform group-hover:scale-105">
            <FileDown className="h-5 w-5" />
          </div>
          <span className="text-lg sm:text-xl font-black tracking-tight text-foreground">
            Pixl<span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Expert</span>
          </span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden items-center gap-2 md:flex">
          <Link
            href="/"
            className="flex items-center gap-1.5 h-9 rounded-full px-4 text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 transition-all hover:bg-emerald-500/20"
          >
            <HomeIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Home</span>
          </Link>

          {/* Image Tools Hover Menu */}
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1.5 h-9 rounded-full px-4 text-xs font-black text-muted-foreground group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:bg-purple-500/10 transition-all cursor-pointer"
            >
              <ImageIcon className="h-3.5 w-3.5 text-purple-500" />
              <span>Image Tools</span>
              <ChevronDown className="h-3 w-3 opacity-60 group-hover:rotate-180 transition-transform duration-150" />
            </button>

            <div className="absolute left-0 top-full pt-1 opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto transition-all duration-200 z-50">
              <div className="w-[340px] max-w-[calc(100vw-2rem)] p-2.5 rounded-3xl border border-white/60 dark:border-white/10 bg-white/95 dark:bg-slate-900/95 shadow-2xl backdrop-blur-2xl space-y-1">
                <div className="px-2 py-1.5 text-[10px] font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                    <span>IMAGE UTILITIES</span>
                  </span>
                  <span className="rounded-full bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 text-[9px] font-black text-purple-600 dark:text-purple-300">
                    7 Tools
                  </span>
                </div>
                <div className="grid gap-1">
                  {imageToolsList.map((tool) => {
                    const Icon = tool.icon
                    return (
                      <Link
                        key={tool.title}
                        href={tool.href}
                        className="group/item flex items-center justify-between p-2 rounded-2xl border border-transparent hover:border-purple-500/30 hover:bg-purple-500/10 hover:shadow-xs transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} group-hover/item:scale-105 transition-transform`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-foreground group-hover/item:text-purple-600 dark:group-hover/item:text-purple-400 transition-colors truncate">
                              {tool.title}
                            </div>
                            <div className="text-[10px] text-muted-foreground line-clamp-1">
                              {tool.description}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60 group-hover/item:text-purple-500 group-hover/item:translate-x-0.5 transition-all ml-1" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* PDF Tools Hover Menu */}
          <div className="relative group">
            <button
              type="button"
              className="flex items-center gap-1.5 h-9 rounded-full px-4 text-xs font-black text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:bg-emerald-500/10 transition-all cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-emerald-500" />
              <span>PDF Tools</span>
              <ChevronDown className="h-3 w-3 opacity-60 group-hover:rotate-180 transition-transform duration-150" />
            </button>

            <div className="absolute left-0 top-full pt-1 opacity-0 invisible pointer-events-none group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto transition-all duration-200 z-50">
              <div className="w-[340px] max-w-[calc(100vw-2rem)] p-2.5 rounded-3xl border border-white/60 dark:border-white/10 bg-white/95 dark:bg-slate-900/95 shadow-2xl backdrop-blur-2xl max-h-[440px] overflow-y-auto space-y-1">
                <div className="px-2 py-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center justify-between sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10 py-1">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                    <span>PDF SUITE</span>
                  </span>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[9px] font-black text-emerald-600 dark:text-emerald-300">
                    10 Tools
                  </span>
                </div>
                <div className="grid gap-1">
                  {pdfToolsList.map((tool) => {
                    const Icon = tool.icon
                    return (
                      <Link
                        key={tool.title}
                        href={tool.href}
                        className="group/item flex items-center justify-between p-2 rounded-2xl border border-transparent hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:shadow-xs transition-all duration-200 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} group-hover/item:scale-105 transition-transform`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-foreground group-hover/item:text-emerald-600 dark:group-hover/item:text-emerald-400 transition-colors truncate">
                              {tool.title}
                            </div>
                            <div className="text-[10px] text-muted-foreground line-clamp-1">
                              {tool.description}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60 group-hover/item:text-emerald-500 group-hover/item:translate-x-0.5 transition-all ml-1" />
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Right Actions & Mobile Hamburger Menu Trigger */}
        <div className="flex items-center gap-2">
          <AuthModal />

          {/* Mobile Drawer Trigger Sheet */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card text-foreground md:hidden hover:bg-card/80 cursor-pointer"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </button>
            </SheetTrigger>

            {/* Mobile Drawer Popup Content (Liquid Glass Multi-Gradient) */}
            <SheetContent side="right" className="w-full max-w-[340px] sm:max-w-[380px] p-0 overflow-y-auto overflow-x-hidden touch-pan-y overscroll-contain bg-gradient-to-b from-card/98 via-background/98 to-purple-950/25 backdrop-blur-2xl border-l border-white/20 dark:border-white/10 shadow-2xl z-[100]">
              {/* Accessible Header Box */}
              <div className="p-4 sm:p-5 pb-4 border-b border-border/40 space-y-2 sticky top-0 z-20 bg-background/90 backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 text-white shadow-md shadow-purple-500/20">
                      <FileDown className="h-5.5 w-5.5" />
                    </div>
                    <div>
                      <SheetTitle className="text-lg font-black tracking-tight text-foreground text-left">
                        Pixl<span className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 bg-clip-text text-transparent">Expert</span>
                      </SheetTitle>
                      <SheetDescription className="text-[10px] font-extrabold tracking-widest bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent uppercase text-left">
                        100% FREE • IN-BROWSER TOOLS
                      </SheetDescription>
                    </div>
                  </div>

                  <SheetClose asChild>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="flex h-8.5 w-8.5 items-center justify-center rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-600 dark:text-purple-300 hover:bg-purple-500/20 hover:scale-105 transition-all shadow-xs cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Close sidebar</span>
                    </button>
                  </SheetClose>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-6">
                {/* Category 1: 🖼️ IMAGE TOOLS */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-widest text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                      <ImageIcon className="h-3.5 w-3.5 text-purple-500" />
                      <span>IMAGE TOOLS</span>
                    </span>
                    <span className="rounded-full bg-gradient-to-r from-purple-500/15 to-pink-500/15 border border-purple-500/30 px-2.5 py-0.5 text-[9px] font-extrabold text-purple-700 dark:text-purple-300">
                      7 Tools
                    </span>
                  </div>

                  <div className="grid gap-2 w-full max-w-full">
                    {imageToolsList.map((tool) => {
                      const Icon = tool.icon
                      return (
                        <SheetClose key={tool.title} asChild>
                          <Link
                            href={tool.href}
                            className="group flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border border-white/40 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 hover:bg-gradient-to-r hover:from-purple-500/15 hover:to-pink-500/15 hover:border-purple-500/40 hover:shadow-md transition-all duration-200 w-full min-w-0 box-border"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} group-hover:scale-105 transition-transform`}>
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-foreground truncate group-hover:text-purple-600 dark:group-hover:text-purple-300 transition-colors">
                                  {tool.title}
                                </div>
                                <div className="text-[10px] text-muted-foreground truncate font-medium">
                                  {tool.description}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-purple-500 group-hover:translate-x-0.5 transition-all ml-1" />
                          </Link>
                        </SheetClose>
                      )
                    })}
                  </div>
                </div>

                {/* Category 2: 📄 PDF TOOLS */}
                <div className="space-y-3 border-t border-border/40 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-emerald-500" />
                      <span>PDF TOOLS</span>
                    </span>
                    <span className="rounded-full bg-gradient-to-r from-emerald-500/15 to-teal-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[9px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      10 Tools
                    </span>
                  </div>

                  <div className="grid gap-2 w-full max-w-full">
                    {pdfToolsList.map((tool) => {
                      const Icon = tool.icon
                      return (
                        <SheetClose key={tool.title} asChild>
                          <Link
                            href={tool.href}
                            className="group flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border border-white/40 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 hover:bg-gradient-to-r hover:from-emerald-500/15 hover:to-teal-500/15 hover:border-emerald-500/40 hover:shadow-md transition-all duration-200 w-full min-w-0 box-border"
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className={`flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl ${tool.iconBg} group-hover:scale-105 transition-transform`}>
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-foreground truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                                  {tool.title}
                                </div>
                                <div className="text-[10px] text-muted-foreground truncate font-medium">
                                  {tool.description}
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all ml-1" />
                          </Link>
                        </SheetClose>
                      )
                    })}
                  </div>
                </div>

                {/* Bottom Quick Navigation Section */}
                <div className="border-t border-border/40 pt-5 space-y-2.5">
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                    <span>QUICK PAGES</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <SheetClose asChild>
                      <Link
                        href="/"
                        className="group flex items-center gap-2.5 p-2.5 rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 hover:bg-gradient-to-r hover:from-emerald-500/15 hover:to-teal-500/15 hover:border-emerald-500/40 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-xs group-hover:scale-110 transition-transform duration-200">
                          <HomeIcon className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-bold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                          Home
                        </span>
                      </Link>
                    </SheetClose>


                    <SheetClose asChild>
                      <Link
                        href="/contact"
                        className="group flex items-center gap-2.5 p-2.5 rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 hover:bg-gradient-to-r hover:from-sky-500/15 hover:to-indigo-500/15 hover:border-sky-500/40 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 text-white shadow-xs group-hover:scale-110 transition-transform duration-200">
                          <Mail className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-bold text-foreground group-hover:text-sky-600 dark:group-hover:text-sky-300 transition-colors">
                          Contact
                        </span>
                      </Link>
                    </SheetClose>

                    <SheetClose asChild>
                      <Link
                        href="/privacy"
                        className="group flex items-center gap-2.5 p-2.5 rounded-2xl border border-white/50 dark:border-white/10 bg-white/60 dark:bg-slate-900/60 hover:bg-gradient-to-r hover:from-rose-500/15 hover:to-pink-500/15 hover:border-rose-500/40 hover:shadow-md transition-all duration-200"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-xs group-hover:scale-110 transition-transform duration-200">
                          <Shield className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-bold text-foreground group-hover:text-rose-600 dark:group-hover:text-rose-300 transition-colors">
                          Privacy
                        </span>
                      </Link>
                    </SheetClose>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
