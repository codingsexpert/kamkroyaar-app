"use client"

import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export function LegalPageHeader() {
  const router = useRouter()

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back()
      return
    }

    router.push("/")
  }

  return (
    <div className="mb-8 flex flex-wrap items-center gap-3">
      <Button variant="outline" size="icon" onClick={handleBack} aria-label="Go back">
        <ArrowLeft className="h-4 w-4" />
      </Button>
    </div>
  )
}
