"use client"

import { AppShell } from "@/components/app-shell"
import { HeroSection } from "@/components/hero-section"
import { OverviewSection } from "@/components/overview-section"
import { Footer } from "@/components/footer"

function HomePage() {
  return (
    <>
      <HeroSection />
      <OverviewSection />
      <Footer />
    </>
  )
}

export default function Page() {
  return (
    <AppShell>
      <HomePage />
    </AppShell>
  )
}
