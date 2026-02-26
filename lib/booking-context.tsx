"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { Booking, Review, GalleryImage } from "./booking-store"
import { DEFAULT_GALLERY } from "./booking-store"

interface BookingContextType {
  bookings: Booking[]
  setBookings: (b: Booking[] | ((prev: Booking[]) => Booking[])) => void
  reviews: Review[]
  setReviews: (r: Review[] | ((prev: Review[]) => Review[])) => void
  gallery: GalleryImage[]
  setGallery: (g: GalleryImage[] | ((prev: GalleryImage[]) => GalleryImage[])) => void
  addBooking: (booking: Booking) => void
  addReview: (review: Review) => void
}

const BookingContext = createContext<BookingContextType | null>(null)

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [gallery, setGallery] = useState<GalleryImage[]>(DEFAULT_GALLERY)

  const addBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev])
  }

  const addReview = (review: Review) => {
    setReviews((prev) => [review, ...prev])
  }

  return (
    <BookingContext.Provider
      value={{
        bookings,
        setBookings,
        reviews,
        setReviews,
        gallery,
        setGallery,
        addBooking,
        addReview,
      }}
    >
      {children}
    </BookingContext.Provider>
  )
}

export function useBookings() {
  const context = useContext(BookingContext)
  if (!context) throw new Error("useBookings must be used within BookingProvider")
  return context
}
