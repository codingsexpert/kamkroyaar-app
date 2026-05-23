import { Github, Instagram, Linkedin, Mail, MessageCircleMore, Twitter } from "lucide-react"

const contactLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mukesh-singh-36b025326",
    icon: Linkedin,
  },
  {
    label: "GitHub",
    href: "https://github.com/codingsexpert",
    icon: Github,
  },
  {
    label: "Discord",
    href: "https://discord.gg/7zS3fSrg",
    icon: MessageCircleMore,
  },
  {
    label: "X",
    href: "https://x.com/codings_expert",
    icon: Twitter,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/mukeshofficial_01",
    icon: Instagram,
  },
  {
    label: "Email",
    href: "mailto:mukeshcodingsexpert@gmail.com",
    icon: Mail,
  },
]

export function ContactSection() {
  return (
    <section id="contact" className="py-16 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-primary/80">Contact</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
              Built by Mukesh Singh
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
              For custom work, collaboration, feedback, or direct contact, reach out on any platform below.
            </p>
          </div>

          <div className="dark-glass-panel rounded-[1.75rem] border border-border/70 bg-card/70 px-5 py-5 shadow-[0_24px_70px_-42px_rgba(22,34,24,0.2)] backdrop-blur dark:border-white/10 dark:bg-white/5 dark:shadow-[0_34px_80px_-48px_rgba(0,0,0,0.8)]">
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            {contactLinks.map((link) => {
              const Icon = link.icon

              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.href.startsWith("mailto:") ? undefined : "noreferrer"}
                  className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground dark:text-foreground/72 dark:hover:text-foreground"
                >
                  <Icon className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-translate-y-0.5" />
                  <span>{link.label}</span>
                </a>
              )
            })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
