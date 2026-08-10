import type { Metadata } from "next"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { User, HardDrive, FileCheck, Shield, Sparkles, Clock, ArrowUpRight } from "lucide-react"

export const metadata: Metadata = {
  title: "User Dashboard - PixlExpert",
  description: "View your saved processing history, total storage saved, and account settings.",
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 py-10">
        <div className="container mx-auto px-4 max-w-5xl space-y-8">
          {/* Header Banner */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-border/60 pb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-2">
                <Sparkles className="h-3.5 w-3.5" />
                User Dashboard
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Welcome Back!</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Track your recent jobs, storage metrics, and saved presets.
              </p>
            </div>
            <Button className="font-semibold text-xs gap-1.5 shadow-md">
              <User className="h-4 w-4" />
              Account Settings
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="dark-glass-panel border-border/70">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Total Storage Saved</p>
                  <p className="text-2xl font-extrabold text-foreground">428 MB</p>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <HardDrive className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="dark-glass-panel border-border/70">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Files Processed</p>
                  <p className="text-2xl font-extrabold text-foreground">34 Files</p>
                </div>
                <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-500">
                  <FileCheck className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>

            <Card className="dark-glass-panel border-border/70">
              <CardContent className="p-5 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-muted-foreground">Account Status</p>
                  <p className="text-2xl font-extrabold text-foreground">Free Tier</p>
                </div>
                <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-500">
                  <Shield className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Processing History Table */}
          <Card className="dark-glass-panel border-border/70">
            <CardHeader className="p-5 border-b border-border/40 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-bold">Recent Processing History</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/40">
                {[
                  { name: "SSC_CGL_Photo_2026.jpg", tool: "Compress Image", size: "34.5 KB", date: "Just now" },
                  { name: "Application_Documents.pdf", tool: "Merge PDF", size: "1.8 MB", date: "2 hours ago" },
                  { name: "Mark-sheet_scan.pdf", tool: "Split PDF", size: "840 KB", date: "Yesterday" },
                  { name: "Passport_Photo_WhiteBG.jpg", tool: "Passport BG Remover", size: "52 KB", date: "3 days ago" },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between gap-4 hover:bg-muted/40 transition-colors">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.tool} • {item.size}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{item.date}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
