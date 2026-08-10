"use client"

import { useState } from "react"
import { Send, CheckCircle2, AlertCircle, RefreshCw, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })

  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!formData.name.trim()) {
      setError("Please enter your name.")
      return
    }

    if (!formData.email.trim() || !formData.email.includes("@")) {
      setError("Please enter a valid email address.")
      return
    }

    if (!formData.phone.trim() || formData.phone.length < 10) {
      setError("Please enter a valid 10-digit Indian phone number.")
      return
    }

    if (!formData.subject.trim()) {
      setError("Please enter a subject.")
      return
    }

    if (!formData.message.trim()) {
      setError("Please enter your message.")
      return
    }

    if (!captchaVerified) {
      setError("Please complete the reCAPTCHA verification.")
      return
    }

    setIsSubmitting(true)

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to send message. Please try again.")
      }

      setIsSuccess(true)
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      })
      setCaptchaVerified(false)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send message. Please try again."
      setError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-2xl border border-border/70 bg-[#0d1117] p-6 shadow-2xl space-y-5">
        {isSuccess ? (
          <div className="py-8 text-center space-y-4 animate-fade-in">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 shadow-md">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xl font-extrabold text-foreground">Message Sent Successfully!</h3>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed max-w-xs mx-auto">
                Thank you for contacting us. We have received your message and will get back to you shortly.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setIsSuccess(false)}
              className="mt-2 text-xs font-extrabold rounded-full px-6 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Send Another Message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-bold text-slate-300">
                Name
              </Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Your Name"
                value={formData.name}
                onChange={handleChange}
                className="h-10 text-sm font-medium bg-[#161b22] border-slate-700/80 focus:border-primary text-foreground placeholder:text-slate-500 rounded-lg"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-bold text-slate-300">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="h-10 text-sm font-medium bg-[#161b22] border-slate-700/80 focus:border-primary text-foreground placeholder:text-slate-500 rounded-lg"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-bold text-slate-300">
                Phone Number
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                maxLength={10}
                placeholder="Your 10-digit Indian Number"
                value={formData.phone}
                onChange={handleChange}
                className="h-10 text-sm font-medium bg-[#161b22] border-slate-700/80 focus:border-primary text-foreground placeholder:text-slate-500 rounded-lg"
              />
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <Label htmlFor="subject" className="text-xs font-bold text-slate-300">
                Subject
              </Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="Subject"
                value={formData.subject}
                onChange={handleChange}
                className="h-10 text-sm font-medium bg-[#161b22] border-slate-700/80 focus:border-primary text-foreground placeholder:text-slate-500 rounded-lg"
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <Label htmlFor="message" className="text-xs font-bold text-slate-300">
                Message
              </Label>
              <Textarea
                id="message"
                name="message"
                rows={3}
                placeholder="Type your message here."
                value={formData.message}
                onChange={handleChange}
                className="text-sm font-medium bg-[#161b22] border-slate-700/80 focus:border-primary text-foreground placeholder:text-slate-500 rounded-lg resize-none"
              />
            </div>

            {/* reCAPTCHA Widget matching exact design in screenshot */}
            <div className="pt-1">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#f9f9f9] dark:bg-[#f9f9f9] text-slate-900 border border-slate-300 shadow-xs">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={captchaVerified}
                    onChange={(e) => setCaptchaVerified(e.target.checked)}
                    className="h-6 w-6 rounded border-slate-400 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
                  />
                  <span className="text-xs font-bold text-slate-800">I&apos;m not a robot</span>
                </label>

                <div className="flex flex-col items-center justify-center text-[9px] text-slate-500 font-semibold leading-tight">
                  <div className="h-6 w-6 relative flex items-center justify-center text-blue-600">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="h-5 w-5 animate-spin-slow">
                      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                    </svg>
                  </div>
                  <span className="tracking-tighter">reCAPTCHA</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-2.5 text-xs font-bold text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Send Message Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-11 text-sm font-extrabold shadow-md bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-all"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Sending Message...
                </>
              ) : (
                "Send Message"
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}