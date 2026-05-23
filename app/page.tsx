import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { AdSlot } from "@/components/ad-slot"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { FaqSection } from "@/components/faq-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

export default function Home() {
  const primaryAdSlot = process.env.NEXT_PUBLIC_AD_SLOT_PRIMARY
  const leftRailAdSlot = process.env.NEXT_PUBLIC_AD_SLOT_LEFT_RAIL
  const rightRailAdSlot = process.env.NEXT_PUBLIC_AD_SLOT_RIGHT_RAIL
  const mobileInlineAdSlot = process.env.NEXT_PUBLIC_AD_SLOT_MOBILE_INLINE

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <AdSlot
        slotId={primaryAdSlot}
        label="Sponsored"
        className="pt-4"
        minHeightClassName="min-h-[74px] md:min-h-[86px]"
      />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1760px] xl:grid xl:grid-cols-[200px_minmax(0,1fr)_200px] xl:gap-6 xl:px-4">
          <aside className="hidden xl:block">
            <AdSlot
              slotId={leftRailAdSlot}
              label="Sponsored"
              contained={false}
              className="sticky top-24 pt-6"
              minHeightClassName="min-h-[520px]"
            />
          </aside>

          <div className="min-w-0">
            <HeroSection />
            <FeaturesSection />
            <HowItWorksSection />
            <AdSlot
              slotId={mobileInlineAdSlot}
              label="Recommended"
              className="py-4 xl:hidden"
              minHeightClassName="min-h-[76px] sm:min-h-[86px]"
            />
            <FaqSection />
            <ContactSection />
          </div>

          <aside className="hidden xl:block">
            <AdSlot
              slotId={rightRailAdSlot}
              label="Sponsored"
              contained={false}
              className="sticky top-24 pt-6"
              minHeightClassName="min-h-[520px]"
            />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
