"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ContactForm } from "@/components/contact-form"
import { MessageSquare } from "lucide-react"

interface ContactModalProps {
  trigger?: React.ReactNode
}

export function ContactModal({ trigger }: ContactModalProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <button type="button" className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors">
            Contact Us
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md border-border/80 bg-[#0d1117] p-4 sm:p-6 text-foreground overflow-y-auto max-h-[90vh] rounded-2xl">
        <DialogHeader className="pb-2">
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold">
            <MessageSquare className="h-5 w-5 text-primary" />
            Contact Us
          </DialogTitle>
        </DialogHeader>
        <ContactForm />
      </DialogContent>
    </Dialog>
  )
}