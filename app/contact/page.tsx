import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ContactForm } from "@/components/contact-form"
import { MessageSquare, Sparkles, ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Contact Us | PixlExpert",
  description: "Get in touch with PixlExpert. Send us your feedback, custom feature requests, or inquiries.",
}

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-10 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-xl text-center space-y-3 mb-8">
            <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-primary shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Get In Touch</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
              Contact <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">PixlExpert</span>
            </h1>

            <p className="text-xs sm:text-sm text-muted-foreground font-medium leading-relaxed max-w-md mx-auto">
              Have questions, feedback, or feature requests? Fill out the form below and we will get back to you!
            </p>

            <div className="flex justify-center gap-2 pt-1 text-[11px] font-bold text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-0.5 shadow-xs">
                <ShieldCheck className="h-3 w-3 text-emerald-500" />
                100% Secure &amp; Direct
              </span>
            </div>
          </div>

          <ContactForm />
        </div>
      </main>
      <Footer />
    </div>
  )
}