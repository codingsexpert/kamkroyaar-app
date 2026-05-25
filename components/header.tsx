"use client"

import Link from "next/link"
import { FileDown, Menu, Moon, ShieldCheck, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const navItems = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#faq", label: "FAQ" },
  { href: "#contact", label: "Contact" },
]

export function Header() {
  const { theme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/78 backdrop-blur-xl dark:border-white/8 dark:bg-background/72 dark:shadow-[0_18px_40px_-34px_rgba(0,0,0,0.85)]">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-[0_12px_30px_-18px_oklch(0.55_0.22_145)]">
            <FileDown className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold tracking-[-0.03em] sm:text-xl">
            Pixl<span className="text-primary">Expert</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-full border border-border/60 bg-card/85 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/6 dark:text-foreground/70 dark:shadow-[0_20px_40px_-28px_rgba(0,0,0,0.7)] lg:flex">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Browser-side processing
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-9 w-9"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Open navigation</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[84vw] max-w-sm border-l border-border/60 bg-background/95 backdrop-blur-xl dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(20,27,34,0.96),rgba(14,18,24,0.98))]">
              <SheetHeader className="border-b border-border/60 pb-4 dark:border-white/10">
                <SheetTitle className="flex items-center gap-2 text-left">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                    <FileDown className="h-4 w-4 text-primary-foreground" />
                  </span>
                  <span>
                    Pixl<span className="text-primary">Expert</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="text-left">
                  Image and PDF compression, directly in your browser.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-3 px-4 py-2">
                {navItems.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <a
                      href={item.href}
                      className="rounded-xl border border-border/60 px-4 py-3 text-sm font-medium transition-colors hover:bg-muted dark:border-white/10 dark:bg-white/4 dark:hover:bg-white/7"
                    >
                      {item.label}
                    </a>
                  </SheetClose>
                ))}
              </div>

              <div className="border-t border-border/60 p-4">
                <div className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground dark:bg-white/6 dark:text-foreground/70">
                  Files are processed locally in the browser during the normal workflow.
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
