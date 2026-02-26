"use client"

import { AppShell } from "@/components/app-shell"
import { RoomGallery } from "@/components/room-gallery"
import { HouseRulesSection } from "@/components/house-rules-section"
import { Footer } from "@/components/footer"
import { useBookings } from "@/lib/booking-context"

function RoomsContent() {
  const { gallery } = useBookings()
  return (
    <>
      <div className="pt-4">
        <RoomGallery gallery={gallery} />
      </div>
      <HouseRulesSection />
      <Footer />
    </>
  )
}

export default function RoomsPage() {
  return (
    <AppShell>
      <RoomsContent />
    </AppShell>
  )
}
