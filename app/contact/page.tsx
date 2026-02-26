"use client"

import { AppShell } from "@/components/app-shell"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

function ContactContent() {
  return (
    <>
      <div className="pt-4">
        <ContactSection />
      </div>
      <Footer />
    </>
  )
}

export default function ContactPage() {
  return (
    <AppShell>
      <ContactContent />
    </AppShell>
  )
}
