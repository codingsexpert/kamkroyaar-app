"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogIn, UserPlus, Sparkles, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react"

interface AuthModalProps {
  trigger?: React.ReactNode
  isOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

export function AuthModal({ trigger, isOpen, onOpenChange }: AuthModalProps) {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"signin" | "signup">("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const supabase = createClient()
  const handleOpenChange = onOpenChange || setOpen
  const modalOpen = isOpen !== undefined ? isOpen : open

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    try {
      if (activeTab === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        setMessage("Signed in successfully!")
        setTimeout(() => handleOpenChange(false), 1200)
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        })
        if (error) throw error
        setMessage("Check your email for the confirmation link!")
      }
    } catch (err: any) {
      setError(err?.message || "Authentication failed. Please check your Supabase credentials.")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError(null)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/`,
        },
      })
      if (error) throw error
    } catch (err: any) {
      setError(err?.message || "Google sign in failed.")
      setLoading(false)
    }
  }

  return (
    <Dialog open={modalOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="dark-glass-panel border-border/80 bg-card/95 backdrop-blur-xl sm:max-w-[420px]">
        <DialogHeader className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Sparkles className="h-6 w-6" />
          </div>
          <DialogTitle className="text-xl font-bold">Welcome to PixlExpert</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Sign in to unlock history, cloud links & unlimited batch size
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Google 1-Click Login */}
          <Button
            variant="outline"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-11 border-border/70 bg-card hover:bg-muted/60 flex items-center justify-center gap-2 text-sm font-medium"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Continue with Google
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="w-full border-t border-border/50" />
            <span className="bg-card px-2 text-[10px] uppercase font-bold text-muted-foreground">Or with Email</span>
          </div>

          <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as "signin" | "signup")}>
            <TabsList className="grid grid-cols-2 h-10 rounded-lg bg-muted/60 p-1 mb-3">
              <TabsTrigger value="signin" className="text-xs font-semibold">
                <LogIn className="h-3.5 w-3.5 mr-1" />
                Sign In
              </TabsTrigger>
              <TabsTrigger value="signup" className="text-xs font-semibold">
                <UserPlus className="h-3.5 w-3.5 mr-1" />
                Create Account
              </TabsTrigger>
            </TabsList>

            <form onSubmit={handleAuth} className="space-y-3">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Email Address</Label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-medium">Password</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="rounded-md border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {message && (
                <div className="rounded-md border border-primary/40 bg-primary/10 p-2.5 text-xs text-primary flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>{message}</span>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full h-10 text-xs font-semibold shadow-md mt-2">
                {loading ? (
                  <>
                    <RefreshCw className="mr-1.5 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : activeTab === "signin" ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
