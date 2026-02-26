"use client"

import { useState } from "react"
import { X, CalendarDays, MapPin, Users, Copy, ChevronRight, QrCode, ChevronDown, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"
import type { Booking } from "@/lib/booking-store"
import { formatCurrency } from "@/lib/booking-store"
import { QRCode } from "@/components/qr-code"
import { format } from "date-fns"

export function MyBookings({
  isOpen,
  onClose,
  bookings,
}: {
  isOpen: boolean
  onClose: () => void
  bookings: Booking[]
}) {
  const { user } = useAuth()
  const [expandedQR, setExpandedQR] = useState<string | null>(null)

  if (!isOpen || !user) return null

  // Filter bookings by current user name or email
  const myBookings = bookings.filter(
    (b) =>
      b.guestEmail?.toLowerCase() === user.email.toLowerCase() ||
      b.guestName.toLowerCase() === user.name.toLowerCase()
  )

  const statusConfig = {
    confirmed: { label: "Confirmed", color: "bg-accent/20 text-accent-foreground" },
    pending: { label: "Pending", color: "bg-muted text-muted-foreground" },
    paid: { label: "Paid", color: "bg-primary/10 text-primary" },
    completed: { label: "Completed", color: "bg-primary/10 text-primary" },
    cancelled: { label: "Cancelled", color: "bg-destructive/10 text-destructive" },
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />

      <div className="relative bg-card rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        <div className="h-1.5 bg-primary" />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-xl text-foreground">My Bookings</h2>
              <p className="text-muted-foreground text-xs mt-0.5">
                {myBookings.length} booking{myBookings.length !== 1 ? "s" : ""} found
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-all"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Booking list */}
          <div className="max-h-[60vh] overflow-y-auto -mx-6 px-6 space-y-3">
            {myBookings.length === 0 ? (
              <div className="text-center py-12">
                <CalendarDays className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-foreground font-medium mb-1">No bookings yet</p>
                <p className="text-muted-foreground text-sm mb-4">
                  Book your stay to see it here!
                </p>
                <Button
                  onClick={onClose}
                  className="bg-foreground text-card hover:bg-foreground/90 rounded-full px-6"
                >
                  Book Now
                </Button>
              </div>
            ) : (
              myBookings.map((booking) => {
                const status = statusConfig[booking.status]
                return (
                  <div
                    key={booking.id}
                    className="bg-secondary/50 rounded-2xl p-4 border border-border hover:border-primary/20 transition-all group"
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <CalendarDays className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-semibold text-foreground text-sm">
                            {"Paul & Bev's Place"}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            Spanish Town, Jamaica
                          </div>
                        </div>
                      </div>
                      <Badge className={`${status.color} border-0 text-xs rounded-full`}>
                        {status.label}
                      </Badge>
                    </div>

                    {/* Dates */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1 bg-card rounded-xl px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Check In</div>
                        <div className="text-foreground font-medium text-sm">
                          {format(new Date(booking.checkIn), "MMM d, yyyy")}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 bg-card rounded-xl px-3 py-2">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Check Out</div>
                        <div className="text-foreground font-medium text-sm">
                          {format(new Date(booking.checkOut), "MMM d, yyyy")}
                        </div>
                      </div>
                    </div>

                    {/* Bottom row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {booking.guests} guest{booking.guests > 1 ? "s" : ""}
                        </span>
                        <span>{booking.nights} night{booking.nights > 1 ? "s" : ""}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground text-sm">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(booking.id)
                            toast.success("Booking ID copied!")
                          }}
                          className="w-7 h-7 rounded-full bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Copy booking ID"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* QR Verification Toggle */}
                    {booking.verificationCode && (
                      <>
                        <button
                          onClick={() => setExpandedQR(expandedQR === booking.id ? null : booking.id)}
                          className="w-full flex items-center justify-between mt-3 pt-3 border-t border-border/50 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                        >
                          <span className="flex items-center gap-1.5">
                            {booking.verified ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                            ) : (
                              <QrCode className="w-3.5 h-3.5" />
                            )}
                            {booking.verified ? "Verified" : "Show Check-In QR Code"}
                          </span>
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expandedQR === booking.id ? "rotate-180" : ""}`} />
                        </button>
                        {expandedQR === booking.id && (
                          <div className="mt-3 pt-3 border-t border-border/50 animate-in slide-in-from-top-2 duration-200">
                            <QRCode data={booking.verificationCode} size={150} />
                            {booking.verified && (
                              <p className="text-[11px] text-primary font-medium mt-2 text-center">
                                Verified {booking.verifiedAt ? format(new Date(booking.verifiedAt), "MMM d 'at' h:mm a") : ""}
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
