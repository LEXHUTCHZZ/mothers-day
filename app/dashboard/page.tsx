"use client"

import { AppShell } from "@/components/app-shell"
import { AdminDashboard } from "@/components/admin-dashboard"
import { useBookings } from "@/lib/booking-context"

function DashboardContent() {
  const { bookings, setBookings, gallery, setGallery, reviews } = useBookings()
  return (
    <AdminDashboard
      bookings={bookings}
      setBookings={setBookings}
      gallery={gallery}
      setGallery={setGallery}
      reviews={reviews}
    />
  )
}

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardContent />
    </AppShell>
  )
}
