"use client"

import { useState } from "react"
import { History, Sparkles, Layers, ChevronDown } from "lucide-react"

export interface SessionStage {
  id: string
  sessionId: string
  sessionTitle: string
  step: string
  description: string
  featuresAdded: string[]
  gradient: string
}

export const projectSessionsList: SessionStage[] = [
  {
    id: "session-1",
    sessionId: "9cb1ff48",
    sessionTitle: "Session 1: ⭐ Foundation & Peak Landmark (Step 2099)",
    step: "Step 1 to 2116",
    description: "Built all 16 core tools, SSC Photo/Sign Resizer (touch drag/zoom/arrows), Direct Home Navbar & Contact Form",
    featuresAdded: [
      "SSC Resizer (35KB/15KB presets, 1-finger drag, 2-finger pinch zoom, 4 nudge arrows, eraser brush)",
      "White (#FFFFFF) & Light Blue (#E0F2FE) BG Changer",
      "Digital PDF Signer (Calligraphy fonts & canvas draw pad)",
      "Drag & Drop PDF Organizer",
      "Direct 🏠 Home Button Navbar (<Link href='/'>)",
      "Colored Social Badges Footer (LinkedIn, GitHub, Instagram, Discord)",
      "Contact Form with Math Verification Captcha",
    ],
    gradient: "from-emerald-500 via-teal-500 to-cyan-500",
  },
  {
    id: "session-2",
    sessionId: "f8010f9f",
    sessionTitle: "Session 2: Mega-Nav Header & Hero Workspace Tabs",
    step: "Step 1 to 1688",
    description: "Created Mega Dropdowns for Image & PDF tools, Hero Live Workspace Box, and SEO dictionary",
    featuresAdded: [
      "Mega Hover Dropdowns (Image Tools & PDF Tools sub-menus)",
      "Hero Live Multi-Tool Workspace Tabs (Compress Image, SSC Resizer, Compress PDF, Merge PDF)",
      "lib/seo-pages.ts (Full metadata & schema dictionary for all 16 tools)",
      "components/auth-modal.tsx (Login & Registration modal)",
    ],
    gradient: "from-purple-500 via-fuchsia-500 to-pink-600",
  },
  {
    id: "session-3",
    sessionId: "ec2d097c",
    sessionTitle: "Session 3: 🌈 10-Color Spectrum & Full Session Integration (Current)",
    step: "Active Session",
    description: "Consolidated Session 1 & 2, added 10-Color Multi-Gradient Spectrum, dual-design toggle & mobile optimization",
    featuresAdded: [
      "Dual-Design Hero Toggle (Clean Ambient Banner <-> Live Multi-Tool Workspace)",
      "10-Color Background Mesh Glows & Animated Card Borders",
      "Mobile Wi-Fi Server Binding (http://192.168.31.108:3000)",
      "Clean 100% Production Build Verification",
    ],
    gradient: "from-blue-500 via-indigo-500 to-violet-600",
  },
]

export function SessionRunner({ activeSession, onSelectSession }: { activeSession: string; onSelectSession: (s: string) => void }) {
  const [isOpen, setIsOpen] = useState(false)

  const currentSessionObj = projectSessionsList.find((s) => s.id === activeSession) || projectSessionsList[0]

  return (
    <div className="sticky top-16 z-40 w-full border-b border-primary/30 bg-card/95 backdrop-blur-xl shadow-xl">
      <div className="container mx-auto p-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${currentSessionObj.gradient} text-white shadow-md`}>
              <History className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-primary">
                  Live Session Runner:
                </span>
                <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/30 px-2 py-0.5 text-[10px] font-black text-primary">
                  {currentSessionObj.step}
                </span>
              </div>
              <h3 className="text-sm font-black text-foreground">{currentSessionObj.sessionTitle}</h3>
              <p className="text-xs text-muted-foreground font-medium line-clamp-1">{currentSessionObj.description}</p>
            </div>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-4 py-1.5 text-xs font-black text-white shadow-md hover:scale-105 transition-all"
          >
            <span>{isOpen ? "Close Session Menu" : "📜 Switch Between All 3 Sessions"}</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
          </button>
        </div>

        {isOpen && (
          <div className="pt-2 grid gap-3 grid-cols-1 md:grid-cols-3">
            {projectSessionsList.map((stg) => {
              const isSelected = activeSession === stg.id
              return (
                <div
                  key={stg.id}
                  onClick={() => {
                    onSelectSession(stg.id)
                    setIsOpen(false)
                  }}
                  className={`cursor-pointer p-3.5 rounded-2xl border transition-all duration-300 space-y-2 ${
                    isSelected
                      ? "border-primary bg-primary/10 shadow-lg scale-[1.02]"
                      : "border-border/70 bg-card/80 hover:bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black text-white bg-gradient-to-r ${stg.gradient}`}>
                      {stg.id.toUpperCase()}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground">{stg.step}</span>
                  </div>

                  <h4 className="text-xs font-black text-foreground">{stg.sessionTitle}</h4>
                  <p className="text-[11px] text-muted-foreground font-medium leading-relaxed">{stg.description}</p>

                  <div className="pt-1 border-t border-border/50 space-y-1">
                    <span className="text-[9px] font-black uppercase text-primary">Key Highlights:</span>
                    <ul className="text-[10px] text-muted-foreground space-y-0.5 font-medium list-disc list-inside">
                      {stg.featuresAdded.slice(0, 3).map((feat, idx) => (
                        <li key={idx} className="truncate">{feat}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
