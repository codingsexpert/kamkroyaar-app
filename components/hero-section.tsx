"use client"

import { useState } from "react"
import { ImageIcon, FileText, Shield, Zap, Lock, Smartphone, ArrowDown } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImageCompressor } from "@/components/image-compressor"
import { PdfCompressor } from "@/components/pdf-compressor"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  const [activeTab, setActiveTab] = useState("image")

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,oklch(1_0_0),transparent_52%)] opacity-70 dark:bg-[radial-gradient(circle_at_top,oklch(0.3_0.05_150/0.32),transparent_55%)] dark:opacity-100" />
        <div className="absolute left-[18%] top-16 h-72 w-72 rounded-full bg-primary/12 blur-3xl dark:bg-primary/14" />
        <div className="absolute right-[14%] top-32 h-64 w-64 rounded-full bg-accent/14 blur-3xl dark:bg-accent/12" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent dark:via-white/18" />
      </div>

      <div className="container mx-auto px-4 py-12 md:py-18">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/6 dark:text-foreground/72 dark:shadow-[0_20px_45px_-30px_rgba(0,0,0,0.75)]">
            Fast private compression
          </div>
          <p className="mt-6 text-balance text-xl leading-8 text-foreground/85 md:text-[2rem] md:leading-[1.42]">
            Compress images and PDFs instantly.
            <span className="font-semibold text-foreground"> 100% free, 100% private</span>
            <span className="text-primary"> and your files never leave your device.</span>
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" className="min-w-44 rounded-full px-6 shadow-[0_18px_38px_-22px_oklch(0.55_0.22_145)]">
              <a href="#compressor">Start Compressing</a>
            </Button>
            <Button asChild variant="outline" size="lg" className="min-w-44 rounded-full border-border/70 bg-card/70 px-6 backdrop-blur dark:border-white/10 dark:bg-white/6 dark:hover:bg-white/9">
              <a href="#how-it-works">See How It Works</a>
            </Button>
          </div>

          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <ArrowDown className="h-4 w-4 text-primary" />
            JPEG, PNG, WebP and PDF support
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 md:gap-4">
          <div className="animate-float-badge flex items-center gap-2 rounded-full border border-border/70 bg-card/85 px-4 py-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/7 dark:shadow-[0_18px_38px_-28px_rgba(0,0,0,0.75)]" style={{ animationDelay: "0s" }}>
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">100% Private</span>
          </div>
          <div className="animate-float-badge flex items-center gap-2 rounded-full border border-border/70 bg-card/85 px-4 py-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/7 dark:shadow-[0_18px_38px_-28px_rgba(0,0,0,0.75)]" style={{ animationDelay: "0.4s" }}>
            <Zap className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium">Lightning Fast</span>
          </div>
          <div className="animate-float-badge flex items-center gap-2 rounded-full border border-border/70 bg-card/85 px-4 py-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/7 dark:shadow-[0_18px_38px_-28px_rgba(0,0,0,0.75)]" style={{ animationDelay: "0.8s" }}>
            <Lock className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">No Upload</span>
          </div>
          <div className="animate-float-badge flex items-center gap-2 rounded-full border border-border/70 bg-card/85 px-4 py-2 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/7 dark:shadow-[0_18px_38px_-28px_rgba(0,0,0,0.75)]" style={{ animationDelay: "1.2s" }}>
            <Smartphone className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium">Works Everywhere</span>
          </div>
        </div>

        <div id="compressor" className="dark-glass-panel mt-14 scroll-mt-24 rounded-[2rem] border border-border/70 bg-card/55 p-4 shadow-[0_30px_80px_-40px_rgba(22,34,24,0.28)] backdrop-blur dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.04))] dark:shadow-[0_36px_90px_-42px_rgba(0,0,0,0.82)] md:p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mx-auto max-w-4xl">
            <div className="mb-6 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-primary/80">Compressor</p>
              <p className="mt-2 text-sm text-muted-foreground">Pick your file type, choose the target size, and download the result in seconds.</p>
            </div>
            <TabsList className="dark-glass-pill mx-auto grid h-14 w-full max-w-md grid-cols-2 rounded-full border border-border/60 bg-muted/60 p-1 dark:border-white/10 dark:bg-white/6">
              <TabsTrigger value="image" className="flex items-center gap-2 rounded-full text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <ImageIcon className="h-5 w-5" />
                Image
              </TabsTrigger>
              <TabsTrigger value="pdf" className="flex items-center gap-2 rounded-full text-base data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileText className="h-5 w-5" />
                PDF
              </TabsTrigger>
            </TabsList>

            <TabsContent value="image" className="mt-8">
              <ImageCompressor />
            </TabsContent>

            <TabsContent value="pdf" className="mt-8">
              <PdfCompressor />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}
