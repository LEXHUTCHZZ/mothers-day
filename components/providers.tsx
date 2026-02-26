"use client"

import type { ReactNode } from "react"
import { AuthProvider } from "@/lib/auth-context"
import { BookingProvider } from "@/lib/booking-context"

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <BookingProvider>
        {children}
      </BookingProvider>
    </AuthProvider>
  )
}
