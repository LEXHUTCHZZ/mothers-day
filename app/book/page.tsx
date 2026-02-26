"use client"

import { AppShell } from "@/components/app-shell"
import { BookingSection } from "@/components/booking-section"
import { Footer } from "@/components/footer"
import { useBookings } from "@/lib/booking-context"

function BookContent() {
  const { bookings, addBooking } = useBookings()
  return (
    <>
      <BookingSection onBookingCreated={addBooking} existingBookings={bookings} />
      <Footer />
    </>
  )
}

export default function BookPage() {
  return (
    <AppShell>
      <BookContent />
    </AppShell>
  )
}
