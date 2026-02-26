"use client"

import { AppShell } from "@/components/app-shell"
import { ReviewSection } from "@/components/review-section"
import { Footer } from "@/components/footer"
import { useBookings } from "@/lib/booking-context"

function ReviewsContent() {
  const { reviews, addReview, bookings } = useBookings()
  return (
    <>
      <div className="pt-4">
        <ReviewSection reviews={reviews} onReviewCreated={addReview} bookings={bookings} />
      </div>
      <Footer />
    </>
  )
}

export default function ReviewsPage() {
  return (
    <AppShell>
      <ReviewsContent />
    </AppShell>
  )
}
