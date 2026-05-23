import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  {
    question: "Are my files uploaded to a server?",
    answer:
      "No. The core workflow is browser-based, which means files are normally processed locally and are not uploaded during regular use.",
  },
  {
    question: "Will image compression hit the exact target size?",
    answer:
      "Target-size mode is best effort. In many cases it gets very close, but an exact value cannot be guaranteed for every file.",
  },
  {
    question: "Why can PDF compression feel more limited?",
    answer:
      "PDF optimization can be more constrained than image compression because document structure, fonts, and embedded assets vary a lot from file to file.",
  },
  {
    question: "Which formats are supported?",
    answer:
      "For images, JPEG, PNG, and WebP are supported. For documents, PDF is supported.",
  },
]

export function FaqSection() {
  return (
    <section id="faq" className="border-t border-border bg-muted/30 py-16 dark:border-white/8 dark:bg-white/3 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto inline-flex items-center rounded-full border border-border/70 bg-card/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground shadow-sm dark:border-white/10 dark:bg-white/6 dark:text-foreground/72">
            Need to know
          </div>
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">FAQ</h2>
          <p className="mt-4 text-muted-foreground">
            Short, clear answers to the most common questions.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-3xl">
          <Accordion
            type="single"
            collapsible
            className="dark-glass-panel rounded-[2rem] border border-border/70 bg-card/80 px-6 shadow-[0_24px_70px_-42px_rgba(22,34,24,0.22)] backdrop-blur dark:border-white/10 dark:bg-white/6 dark:shadow-[0_34px_80px_-48px_rgba(0,0,0,0.82)]"
          >
            {faqs.map((faq) => (
              <AccordionItem key={faq.question} value={faq.question}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-sm leading-6 text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  )
}
