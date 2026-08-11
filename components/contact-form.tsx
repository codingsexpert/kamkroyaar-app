"use client"

import { useState, useEffect, useCallback } from "react"
import { Send, CheckCircle2, AlertCircle, RefreshCw, Check, Lock } from "lucide-react"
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

  // Dynamic Alphanumeric Security Captcha State
  const [captchaCode, setCaptchaCode] = useState<string>("")
  const [userCaptchaInput, setUserCaptchaInput] = useState<string>("")
  const [captchaVerified, setCaptchaVerified] = useState<boolean>(false)
  const [captchaError, setCaptchaError] = useState<boolean>(false)

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [isSuccess, setIsSuccess] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  // Generate a realistic 6-character Alphanumeric Security Code
  const generateStrongCaptcha = useCallback(() => {
    const chars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ" // Excludes confusing characters 0, O, 1, I
    let code = ""
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setCaptchaCode(code)
    setUserCaptchaInput("")
    setCaptchaVerified(false)
    setCaptchaError(false)
  }, [])

  useEffect(() => {
    generateStrongCaptcha()
  }, [generateStrongCaptcha])

  // Explicit Verify Button Handler
  const handleVerifyButtonClick = () => {
    setError(null)
    if (!userCaptchaInput.trim()) {
      setCaptchaError(true)
      return
    }

    if (userCaptchaInput.trim().toUpperCase() === captchaCode) {
      setCaptchaVerified(true)
      setCaptchaError(false)
    } else {
      setCaptchaVerified(false)
      setCaptchaError(true)
    }
  }

  const handleCaptchaInputChange = (val: string) => {
    setUserCaptchaInput(val)
    setCaptchaVerified(false)
    setCaptchaError(false)
    setError(null)
  }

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
      setError("Please fill the security code and click 'Verify Code' before submitting.")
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
      generateStrongCaptcha()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to send message. Please try again."
      setError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md mx-auto relative group">
      {/* Liquid Multi-Gradient Ambient Glow Effect */}
      <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 opacity-35 blur-xl group-hover:opacity-50 transition-opacity duration-500 pointer-events-none" />

      {/* Frosted Liquid Glass Card Container */}
      <div className="relative rounded-3xl border border-white/80 dark:border-white/15 bg-white/70 dark:bg-slate-900/70 p-6 sm:p-7 shadow-2xl backdrop-blur-2xl space-y-5 transition-all">
        {isSuccess ? (
          <div className="py-10 text-center space-y-4 animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-foreground">Message Sent Successfully!</h3>
              <p className="text-xs text-muted-foreground font-medium leading-relaxed max-w-xs mx-auto">
                Thank you for contacting PixlExpert. We have received your inquiry and will reach out to you shortly.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setIsSuccess(false)}
              className="mt-3 text-xs font-black rounded-full px-7 h-10 bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-500 hover:to-pink-500 shadow-md transition-all cursor-pointer"
            >
              Send Another Message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Header Title Accent */}
            <div className="flex items-center gap-2 pb-1 border-b border-border/40">
              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500" />
              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Fill Your Details
              </span>
            </div>

            {/* Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-black uppercase tracking-wider text-foreground/80">
                Your Name
              </Label>
              <Input
                id="name"
                name="name"
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                className="h-11 text-base sm:text-sm font-medium bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-foreground placeholder:text-muted-foreground/60 rounded-xl transition-all"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-black uppercase tracking-wider text-foreground/80">
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                className="h-11 text-base sm:text-sm font-medium bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-foreground placeholder:text-muted-foreground/60 rounded-xl transition-all"
              />
            </div>

            {/* Phone Number */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-xs font-black uppercase tracking-wider text-foreground/80">
                Phone Number
              </Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={handleChange}
                className="h-11 text-base sm:text-sm font-medium bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-foreground placeholder:text-muted-foreground/60 rounded-xl transition-all"
              />
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <Label htmlFor="subject" className="text-xs font-black uppercase tracking-wider text-foreground/80">
                Subject
              </Label>
              <Input
                id="subject"
                name="subject"
                type="text"
                placeholder="How can we help you?"
                value={formData.subject}
                onChange={handleChange}
                className="h-11 text-base sm:text-sm font-medium bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-foreground placeholder:text-muted-foreground/60 rounded-xl transition-all"
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <Label htmlFor="message" className="text-xs font-black uppercase tracking-wider text-foreground/80">
                Message
              </Label>
              <Textarea
                id="message"
                name="message"
                rows={3}
                placeholder="Type your message here..."
                value={formData.message}
                onChange={handleChange}
                className="text-base sm:text-sm font-medium bg-white/70 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-foreground placeholder:text-muted-foreground/60 rounded-xl resize-none transition-all"
              />
            </div>

            {/* Strong Alphanumeric Security Captcha Box with Single Error Display */}
            <div className="pt-1">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-rose-500/10 border border-purple-500/30 backdrop-blur-md space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Lock className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-foreground">
                      Security Verification
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={generateStrongCaptcha}
                    title="New Code"
                    className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>New Code</span>
                  </button>
                </div>

                {/* Distorted Captcha Visual Display Box */}
                <div className="relative h-11 rounded-xl bg-slate-900 border border-purple-500/40 flex items-center justify-center overflow-hidden shadow-inner select-none">
                  {/* Noise & Distortion Overlays */}
                  <div className="absolute inset-0 bg-[radial-gradient(#ec4899_1px,transparent_1px)] [background-size:8px_8px] opacity-20 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-transparent to-pink-500/20 pointer-events-none" />
                  
                  {/* Strike-through Distortion Line */}
                  <div className="absolute w-full h-[2px] bg-pink-500/50 rotate-[-4deg] top-1/2 -translate-y-1/2 pointer-events-none" />
                  <div className="absolute w-full h-[1.5px] bg-purple-400/40 rotate-[3deg] top-1/3 pointer-events-none" />

                  {/* Styled Security Code Text */}
                  <span className="font-mono text-lg font-black tracking-[0.35em] text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-rose-300 transform skew-x-[-8deg] drop-shadow-sm select-none">
                    {captchaCode}
                  </span>
                </div>

                {/* Input Field + Explicit "Verify Code" Button */}
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    maxLength={6}
                    placeholder="Enter 6-char code"
                    value={userCaptchaInput}
                    onChange={(e) => handleCaptchaInputChange(e.target.value)}
                    className={`h-11 text-base sm:text-sm font-mono font-black uppercase bg-white dark:bg-slate-800 border placeholder:text-muted-foreground/50 rounded-xl flex-1 tracking-wider shadow-xs transition-all ${
                      captchaVerified
                        ? "border-emerald-500 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20"
                        : captchaError
                        ? "border-rose-500 text-rose-600 dark:text-rose-400 ring-2 ring-rose-500/20"
                        : "border-slate-300 dark:border-slate-700 focus:border-purple-500"
                    }`}
                  />

                  <Button
                    type="button"
                    onClick={handleVerifyButtonClick}
                    disabled={captchaVerified}
                    className={`h-11 px-4 text-xs font-black rounded-xl transition-all shadow-xs shrink-0 cursor-pointer ${
                      captchaVerified
                        ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40"
                        : "bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20"
                    }`}
                  >
                    {captchaVerified ? (
                      <span className="flex items-center gap-1">
                        <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        Verified
                      </span>
                    ) : (
                      "Verify Code"
                    )}
                  </Button>
                </div>

                {/* Status Indicator (Single Location) */}
                <div className="flex items-center justify-between text-[11px] font-bold">
                  {captchaVerified ? (
                    <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-extrabold animate-scale-in">
                      <Check className="h-4 w-4" />
                      <span>Security Code Verified! You can now send message.</span>
                    </div>
                  ) : captchaError ? (
                    <p className="text-rose-500 dark:text-rose-400">
                      Incorrect security code. Please check and click Verify Code again.
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-[10px]">
                      Type the 6-character code above &amp; click &quot;Verify Code&quot;.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs font-bold text-rose-600 dark:text-rose-400 shadow-xs">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 text-base sm:text-sm font-black shadow-lg shadow-purple-500/25 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-500 hover:via-pink-500 hover:to-rose-500 text-white rounded-xl transition-all duration-300 transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="mr-2 h-4.5 w-4.5 animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4.5 w-4.5" />
                  Send Message
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}