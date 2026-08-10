"use client"

import React, { createContext, useContext, useState } from "react"

type Language = "en" | "hi"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.imageTools": "Image Tools",
    "nav.pdfTools": "PDF Tools",
    "nav.dashboard": "Dashboard",
    "nav.signIn": "Sign In",
    "hero.badge": "100% Free • All Tools in One Place",
    "hero.title": "Work with Images & PDFs in Seconds.",
  },
  hi: {
    "nav.imageTools": "इमेज टूल्स",
    "nav.pdfTools": "पीडीएफ टूल्स",
    "nav.dashboard": "डैशबोर्ड",
    "nav.signIn": "साइन इन",
    "hero.badge": "100% मुफ़्त • सभी टूल्स एक जगह",
    "hero.title": "इमेज और पीडीएफ टूल्स - तेज़ और सुरक्षित।",
  },
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => key,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en")

  const t = (key: string) => {
    return translations[language]?.[key] || key
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
