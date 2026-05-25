import { LegalPageHeader } from "@/components/legal-page-header"

const sections = [
  {
    title: "What We Process",
    body:
      "Image and PDF compression is designed to happen in the browser during the normal workflow. Your files are not uploaded to our servers for standard processing.",
  },
  {
    title: "Analytics",
    body:
      "Basic analytics may be used in production to understand performance and usage trends. The goal is to improve the product, not to collect your files.",
  },
  {
    title: "File Safety",
    body:
      "Password-protected or unsupported files may be rejected if they cannot be processed safely. When processing succeeds, the downloaded output is generated from your browser workflow.",
  },
  {
    title: "Contact",
    body:
      "If you need stricter privacy wording or a more formal business or legal version, this page should be customized with your final contact and company details.",
  },
]

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <LegalPageHeader />
        <div className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-sm backdrop-blur sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Privacy
            </span>
            <span className="text-xs text-muted-foreground">Last updated: May 22, 2026</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Privacy Policy</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            PixlExpert is designed with a privacy-first workflow. Below is a short and clear summary of what the tool processes and what it does not.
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
