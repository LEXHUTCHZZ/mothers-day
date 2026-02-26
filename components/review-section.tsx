"use client"

import { useState } from "react"
import { Star, Search, Send, Check, MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import type { Review, Booking } from "@/lib/booking-store"
import { generateReviewId } from "@/lib/booking-store"

export function ReviewSection({
  reviews,
  onReviewCreated,
  bookings,
}: {
  reviews: Review[]
  onReviewCreated: (review: Review) => void
  bookings: Booking[]
}) {
  const [showForm, setShowForm] = useState(false)
  const [lookupId, setLookupId] = useState("")
  const [foundBooking, setFoundBooking] = useState<Booking | null>(null)
  const [lookupError, setLookupError] = useState(false)
  const [stars, setStars] = useState(5)
  const [reviewText, setReviewText] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleLookup = () => {
    const booking = bookings.find(
      (b) =>
        b.id.toLowerCase() === lookupId.trim().toLowerCase() &&
        (b.status === "completed" || b.status === "paid" || b.status === "confirmed")
    )
    if (booking) {
      setFoundBooking(booking)
      setLookupError(false)
    } else {
      setFoundBooking(null)
      setLookupError(true)
      toast.error("No completed booking found with that ID")
    }
  }

  const handleSubmitReview = () => {
    if (!foundBooking || !reviewText.trim()) {
      toast.error("Please write your review")
      return
    }

    const review: Review = {
      id: generateReviewId(),
      bookingId: foundBooking.id,
      guestName: foundBooking.guestName,
      stars,
      text: reviewText.trim(),
      createdAt: new Date().toISOString(),
    }

    onReviewCreated(review)
    setSubmitted(true)
    toast.success("Thank you for your review!")
  }

  const resetForm = () => {
    setShowForm(false)
    setLookupId("")
    setFoundBooking(null)
    setLookupError(false)
    setStars(5)
    setReviewText("")
    setSubmitted(false)
  }

  return (
    <section id="reviews" className="py-16 bg-secondary/30">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-1">
              Guest Reviews
            </h2>
            <p className="text-muted-foreground text-sm">
              Real stories from real stays
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Write a Review
            </button>
          )}
        </div>

        {/* Review form */}
        {showForm && !submitted && (
          <div className="bg-card rounded-2xl border border-border p-6 mb-8">
            {!foundBooking ? (
              <>
                <h3 className="text-base font-semibold text-foreground mb-1">Find Your Booking</h3>
                <p className="text-muted-foreground text-xs mb-4">
                  Enter the Booking ID from your confirmation
                </p>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Enter Booking ID (e.g. BK-...)"
                      value={lookupId}
                      onChange={(e) => {
                        setLookupId(e.target.value)
                        setLookupError(false)
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleLookup()}
                      className={`pl-10 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground ${
                        lookupError ? "border-destructive" : ""
                      }`}
                    />
                  </div>
                  <Button
                    onClick={handleLookup}
                    disabled={!lookupId.trim()}
                    className="bg-foreground text-card hover:bg-foreground/90 rounded-xl px-5 py-5"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex justify-end mt-3">
                  <Button variant="ghost" size="sm" onClick={resetForm} className="text-muted-foreground rounded-full text-xs">
                    Cancel
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-base font-semibold text-foreground mb-1">
                  Welcome back, {foundBooking.guestName}!
                </h3>
                <p className="text-muted-foreground text-xs mb-5">
                  How was your stay?
                </p>

                <div className="mb-4">
                  <p className="text-xs font-medium text-foreground mb-2">Rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        onClick={() => setStars(s)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`Rate ${s} star${s > 1 ? "s" : ""}`}
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            s <= stars ? "fill-accent text-accent" : "fill-none text-border"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Textarea
                  placeholder="Tell us about your experience..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="rounded-xl text-sm bg-secondary border-border min-h-[100px] text-foreground placeholder:text-muted-foreground mb-4"
                />

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={resetForm}
                    className="flex-1 rounded-full text-sm text-foreground border-border"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitReview}
                    disabled={!reviewText.trim()}
                    className="flex-[2] bg-foreground text-card hover:bg-foreground/90 rounded-full text-sm font-medium"
                  >
                    <Send className="w-4 h-4 mr-1.5" />
                    Submit
                  </Button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Thank you */}
        {submitted && (
          <div className="bg-card rounded-2xl border border-border p-6 mb-8 text-center">
            <div className="w-12 h-12 rounded-full bg-foreground flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-card" />
            </div>
            <h3 className="font-serif text-xl text-foreground mb-1">Thank You!</h3>
            <p className="text-muted-foreground text-sm mb-4">Your review has been submitted.</p>
            <Button
              size="sm"
              onClick={resetForm}
              className="bg-foreground text-card hover:bg-foreground/90 rounded-full px-6"
            >
              Done
            </Button>
          </div>
        )}

        {/* Reviews grid */}
        {reviews.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="bg-card rounded-2xl p-5 border border-border hover:shadow-md transition-shadow"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: r.stars }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                  {Array.from({ length: 5 - r.stars }).map((_, i) => (
                    <Star key={`e-${i}`} className="w-4 h-4 text-border" />
                  ))}
                </div>
                <p className="text-foreground text-sm leading-relaxed mb-4">
                  {`"${r.text}"`}
                </p>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                    <span className="text-foreground font-semibold text-xs">
                      {r.guestName.split(" ").map((n) => n[0]).join("")}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-foreground text-sm block">{r.guestName}</span>
                    <span className="text-[11px] text-muted-foreground">Verified Guest</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {reviews.length === 0 && !showForm && (
          <div className="text-center py-10">
            <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No reviews yet. Be the first to share your experience!
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
