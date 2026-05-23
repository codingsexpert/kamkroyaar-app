import { LegalPageHeader } from "@/components/legal-page-header"

const sections = [
  {
    title: "Acceptable Use",
    body:
      "Use the tool in a lawful and responsible way. Do not upload or process files that you do not have the right to use or that violate applicable laws.",
  },
  {
    title: "No Guarantee of Exact Output",
    body:
      "Compression results depend on file type, content, and technical limits. Exact target sizes or identical percentage reductions cannot be guaranteed for every file.",
  },
  {
    title: "Service Availability",
    body:
      "The tool is provided on an as-is basis. It may be updated, improved, or temporarily unavailable from time to time.",
  },
  {
    title: "Your Responsibility",
    body:
      "You are responsible for keeping backups of important original files. It is best practice to verify downloaded outputs before final use.",
  },
]

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <LegalPageHeader />
        <div className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-sm backdrop-blur sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Terms
            </span>
            <span className="text-xs text-muted-foreground">Last updated: May 22, 2026</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Terms of Use</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            KamKroYaar is a lightweight browser-based tool. Below is a simple summary of the basic conditions and user responsibilities that apply when using it.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {sections.map((section, index) => (
            <section
              key={section.title}
              className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm sm:p-6"
            >
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>
              </div>
              <p className="text-sm leading-7 text-muted-foreground">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
