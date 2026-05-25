import { Zap, Shield, Smartphone, Globe, Clock, HardDrive } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: Shield,
    title: "100% Private",
    description: "Your files are processed in the browser, so nothing is uploaded during the normal workflow.",
  },
  {
    icon: Zap,
    title: "Super Fast",
    description: "Get results quickly with a fast compression flow and minimal waiting.",
  },
  {
    icon: Smartphone,
    title: "Works Everywhere",
    description: "Built to work smoothly across desktop, mobile, and tablet devices.",
  },
  {
    icon: Globe,
    title: "No Sign Up",
    description: "No account setup, no login, and no extra steps before you get started.",
  },
  {
    icon: Clock,
    title: "Unlimited Use",
    description: "Compress files whenever you need to, with no usage cap built into the tool.",
  },
  {
    icon: HardDrive,
    title: "Custom Size",
    description: "Set a custom size target in KB or MB for more control over the output.",
  },
  {
    icon: Shield,
    title: "Browser Processing",
    description: "Browser-based processing helps keep the workflow private and lightweight.",
  },
  {
    icon: Zap,
    title: "Quick Results",
    description: "Fast turnaround for both images and PDFs without unnecessary delays.",
  },
  {
    icon: Smartphone,
    title: "Mobile Friendly",
    description: "Upload, compress, and download comfortably even on smaller screens.",
  },
  {
    icon: Globe,
    title: "Instant Access",
    description: "No app install required. Open the site and start compressing right away.",
  },
  {
    icon: Clock,
    title: "Use Anytime",
    description: "Use it whenever you need, without worrying about schedules or quotas.",
  },
  {
    icon: HardDrive,
    title: "Better Control",
    description: "Target size and quality options give you more practical control over the result.",
  },
]

const marqueeRows = [features.slice(0, 6), features.slice(6, 12)]

export function FeaturesSection() {
  return (
    <section id="features" className="border-t border-border bg-muted/30 py-16 dark:border-white/8 dark:bg-white/3 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto inline-flex items-center rounded-full border border-border/70 bg-card/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6 dark:text-foreground/72">
            Why it works
          </div>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Why Choose <span className="text-primary">PixlExpert</span>?
          </h2>
          <p className="mt-4 text-muted-foreground">
            Simple, fast, and private file compression without extra friction.
          </p>
        </div>

        <div className="dark-glass-panel mt-12 bg-card/40 p-4 shadow-[0_24px_70px_-42px_rgba(22,34,24,0.22)] backdrop-blur dark:bg-white/4 dark:shadow-[0_34px_80px_-48px_rgba(0,0,0,0.82)] md:p-5">
          <div className="space-y-4 overflow-hidden">
          {marqueeRows.map((row, rowIndex) => (
            <div key={rowIndex} className="relative overflow-hidden">
              <div
                className={`flex w-max gap-4 will-change-transform ${
                  rowIndex === 0 ? "animate-marquee-left" : "animate-marquee-right"
                }`}
              >
                {[0, 1].map((groupIndex) => (
                  <div key={groupIndex} className="flex gap-4">
                    {row.map((feature, featureIndex) => (
                      <Card
                        key={`${rowIndex}-${groupIndex}-${feature.title}-${featureIndex}`}
                        className="interactive-touch dark-glass-panel w-[180px] flex-shrink-0 border-border/60 bg-card/90 shadow-sm backdrop-blur transition-all hover:-translate-y-1 hover:shadow-md active:border-primary/40 active:bg-primary/5 dark:border-white/10 dark:bg-white/7 dark:hover:bg-white/9 dark:hover:shadow-[0_20px_44px_-28px_rgba(0,0,0,0.78)] md:w-[200px]"
                      >
                        <CardContent className="p-3.5">
                          <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                            <feature.icon className="h-4.5 w-4.5 text-primary" />
                          </div>
                          <h3 className="text-sm font-semibold">{feature.title}</h3>
                          <p className="mt-1 text-[11px] leading-4.5 text-muted-foreground">
                            {feature.description}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-muted/70 to-transparent dark:from-background" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-muted/70 to-transparent dark:from-background" />
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  )
}
