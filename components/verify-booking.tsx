"use client"

import { useState } from "react"
import { Shield, Search, CheckCircle2, XCircle, CalendarDays, Users, MapPin, QrCode, ArrowRight, Scan } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"
import { useBookings } from "@/lib/booking-context"
import { formatCurrency } from "@/lib/booking-store"
import { QRCode } from "@/components/qr-code"
import { format } from "date-fns"
import Link from "next/link"

export function VerifyBooking() {
  const { isLoggedIn, isHost, user } = useAuth()
  const { bookings, setBookings } = useBookings()
  const [code, setCode] = useState("")
  const [result, setResult] = useState<"idle" | "found" | "not-found" | "already-verified">("idle")
  const [matchedIndex, setMatchedIndex] = useState(-1)
  const [isSearching, setIsSearching] = useState(false)

  const handleVerify = () => {
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) {
      toast.error("Please enter a verification code")
      return
    }

    setIsSearching(true)
    // Simulate scan delay
    setTimeout(() => {
      const idx = bookings.findIndex(
        (b) => b.verificationCode === trimmed || b.id === trimmed
      )
      setIsSearching(false)

      if (idx === -1) {
        setResult("not-found")
        setMatchedIndex(-1)
        toast.error("No booking found with that code")
        return
      }

      const booking = bookings[idx]
      if (booking.verified) {
        setResult("already-verified")
        setMatchedIndex(idx)
        toast.info("This booking was already verified")
        return
      }

      setResult("found")
      setMatchedIndex(idx)
    }, 1000)
  }

  const handleConfirmVerification = () => {
    if (matchedIndex < 0) return
    setBookings((prev) =>
      prev.map((b, i) =>
        i === matchedIndex
          ? { ...b, verified: true, verifiedAt: new Date().toISOString(), verifiedBy: user?.name || "Host" }
          : b
      )
    )
    toast.success("Booking verified successfully! Welcome the guest.")
    setResult("idle")
    setCode("")
    setMatchedIndex(-1)
  }

  const matched = matchedIndex >= 0 ? bookings[matchedIndex] : null

  // Only hosts can access
  if (!isLoggedIn || !isHost) {
    return (
      <div className="py-20 bg-background min-h-[80vh]">
        <div className="max-w-md mx-auto px-6 text-center">
          <div className="bg-card rounded-2xl border border-border p-8 animate-scale-in">
            <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-5">
              <Shield className="w-7 h-7 text-destructive" />
            </div>
            <h2 className="font-serif text-2xl text-foreground mb-2">Host Access Only</h2>
            <p className="text-muted-foreground text-sm">
              Only Bev and Paul can verify guest bookings. Please sign in with a host account.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8 bg-background min-h-[80vh]">
      <div className="max-w-lg mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-8 animate-reveal-up">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Scan className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-serif text-3xl text-foreground mb-2">Verify Guest</h1>
          <p className="text-muted-foreground text-sm">
            Enter the guest{"'"}s verification code or booking ID to confirm their arrival
          </p>
        </div>

        {/* Code input */}
        <div className="bg-card rounded-2xl border border-border p-6 mb-6 animate-scale-in">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 block">
            Verification Code or Booking ID
          </label>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <QrCode className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="e.g. A3K7-X9P2 or BK-..."
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase())
                  if (result !== "idle") setResult("idle")
                }}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground font-mono tracking-wider"
              />
            </div>
            <Button
              size="lg"
              onClick={handleVerify}
              disabled={isSearching || !code.trim()}
              className="bg-foreground text-card hover:bg-foreground/90 rounded-xl px-6 py-5 text-sm font-medium gap-2 active:scale-95 transition-all"
            >
              {isSearching ? (
                <div className="w-5 h-5 border-2 border-card/30 border-t-card rounded-full animate-spin" />
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Verify
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Results */}
        {result === "not-found" && (
          <div className="bg-destructive/5 border border-destructive/10 rounded-2xl p-6 text-center animate-scale-in">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
            <h3 className="font-serif text-xl text-foreground mb-1">Not Found</h3>
            <p className="text-muted-foreground text-sm">
              No booking matches this code. Double check the code and try again.
            </p>
          </div>
        )}

        {result === "already-verified" && matched && (
          <div className="bg-accent/10 border border-accent/20 rounded-2xl p-6 text-center animate-scale-in">
            <CheckCircle2 className="w-12 h-12 text-accent mx-auto mb-3" />
            <h3 className="font-serif text-xl text-foreground mb-1">Already Verified</h3>
            <p className="text-muted-foreground text-sm mb-4">
              This booking was verified{matched.verifiedAt ? ` on ${format(new Date(matched.verifiedAt), "MMM d 'at' h:mm a")}` : ""}{matched.verifiedBy ? ` by ${matched.verifiedBy}` : ""}.
            </p>
            <div className="bg-card rounded-xl p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Guest</span>
                <span className="font-medium text-foreground">{matched.guestName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booking ID</span>
                <span className="font-mono text-foreground text-xs">{matched.id}</span>
              </div>
            </div>
          </div>
        )}

        {result === "found" && matched && (
          <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 animate-scale-in">
            <div className="text-center mb-5">
              <CheckCircle2 className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="font-serif text-xl text-foreground mb-1">Booking Found</h3>
              <p className="text-muted-foreground text-sm">Review the details below and confirm the guest{"'"}s arrival</p>
            </div>

            {/* QR Code display */}
            <div className="flex justify-center mb-5">
              <QRCode data={matched.verificationCode} size={140} showLabel={false} />
            </div>

            {/* Booking details */}
            <div className="bg-card rounded-xl p-5 space-y-3 text-sm mb-5">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Guest Name</span>
                <span className="font-semibold text-foreground">{matched.guestName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Phone</span>
                <span className="text-foreground">{matched.guestPhone}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Check In</span>
                <span className="font-medium text-foreground">{format(new Date(matched.checkIn), "MMM d, yyyy")}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Check Out</span>
                <span className="font-medium text-foreground">{format(new Date(matched.checkOut), "MMM d, yyyy")}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Guests</span>
                <span className="text-foreground">{matched.guests}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between items-center">
                <span className="font-bold text-foreground">Total Due</span>
                <span className="font-bold text-primary text-lg">{formatCurrency(matched.totalPrice)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Verification Code</span>
                <span className="font-mono font-bold tracking-widest text-foreground">{matched.verificationCode}</span>
              </div>
            </div>

            {/* Confirm button */}
            <Button
              size="lg"
              onClick={handleConfirmVerification}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 text-sm font-medium gap-2 active:scale-[0.98] transition-all animate-pulse-glow"
            >
              <CheckCircle2 className="w-5 h-5" />
              Confirm Guest Arrival
            </Button>
          </div>
        )}

        {/* Recent verifications */}
        {bookings.filter((b) => b.verified).length > 0 && (
          <div className="mt-8 animate-reveal-up">
            <h3 className="font-serif text-lg text-foreground mb-3">Recent Verifications</h3>
            <div className="space-y-2">
              {bookings
                .filter((b) => b.verified)
                .slice(0, 5)
                .map((b) => (
                  <div key={b.id} className="bg-card rounded-xl border border-border p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-foreground">{b.guestName}</span>
                        <p className="text-[11px] text-muted-foreground">{b.verifiedAt ? format(new Date(b.verifiedAt), "MMM d, h:mm a") : "Verified"}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{b.verificationCode}</span>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
