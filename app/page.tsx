import type { Metadata } from "next"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { ToolsGrid } from "@/components/tools-grid"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { FaqSection } from "@/components/faq-section"
import { TubesCtaSection } from "@/components/tubes-cta-section"
import { Footer } from "@/components/footer"
import { AdSlot } from "@/components/ad-slot"

export const metadata: Metadata = {
  title: "PixlExpert - Free In-Browser PDF & Media Suite | SSC Resizer & Image Tools",
  description:
    "Compress images to target KB, resize SSC exam photos (35KB/15KB), sign PDFs, watermark, merge, split, and edit files 100% in browser with 0% data uploaded.",
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent overflow-x-hidden w-full max-w-full">
      {/* Section 1: Sticky Mega Navigation Header */}
      <Header />

      <main className="flex-1 overflow-x-hidden w-full max-w-full">
        <HeroSection />

        <ToolsGrid />

        <AdSlot slotId={process.env.NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE} />

        <FeaturesSection />

        <HowItWorksSection />

        <TestimonialsSection />

        <FaqSection />

        <TubesCtaSection />
      </main>

      {/* Section 8: Colored Brand Badges Footer */}
      <Footer />
    </div>
  )
}
