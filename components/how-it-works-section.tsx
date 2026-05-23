import { Upload, Settings2, Download } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const steps = [
  {
    icon: Upload,
    title: "1. Select Your File",
    description: "Drag and drop an image or PDF, or choose one directly from your device.",
  },
  {
    icon: Settings2,
    title: "2. Choose Compression Settings",
    description: "Set a quality level or size target, then let the app prepare the best result it can.",
  },
  {
    icon: Download,
    title: "3. Download the Result",
    description: "Review the new file size, compare the savings, and download the compressed file in one click.",
  },
]

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto inline-flex items-center rounded-full border border-border/70 bg-card/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6 dark:text-foreground/72">
            Workflow
          </div>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">How It Works</h2>
          <p className="mt-4 text-muted-foreground">
            A simple workflow with no account setup and no unnecessary steps.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step) => (
            <Card
              key={step.title}
              className="interactive-touch dark-glass-panel border-border/60 bg-card/80 shadow-sm backdrop-blur transition-all hover:-translate-y-1 hover:shadow-md active:border-primary/40 active:bg-primary/5 dark:border-white/10 dark:bg-white/7 dark:hover:bg-white/9 dark:hover:shadow-[0_20px_44px_-28px_rgba(0,0,0,0.78)]"
            >
              <CardContent className="p-3.5 sm:p-4">
                <div className="mb-2.5 flex h-8.5 w-8.5 items-center justify-center rounded-lg bg-primary/10">
                  <step.icon className="h-4 w-4 text-primary" />
                </div>
                <h3 className="text-sm font-semibold">{step.title}</h3>
                <p className="mt-1 text-[11px] leading-4.5 text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
