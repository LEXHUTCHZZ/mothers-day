"use client"

import { useState, useMemo, useRef, useEffect } from "react"
import {
  CalendarDays, Users, ChevronLeft, ChevronRight, Check,
  Banknote, Phone, Mail, User, MessageSquare,
  CalendarPlus, Printer, Copy, ArrowRight, Sparkles, PartyPopper
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import {
  NIGHTLY_RATE, calculateNights, formatCurrency, generateId, generateVerificationCode,
  type Booking
} from "@/lib/booking-store"
import { QRCode } from "@/components/qr-code"
import { useAuth } from "@/lib/auth-context"
import { Confetti } from "@/components/confetti"
import {
  format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isBefore, isAfter, isSameDay, startOfDay, getDay
} from "date-fns"

export function BookingSection({ onBookingCreated, existingBookings = [] }: { onBookingCreated?: (booking: Booking) => void; existingBookings?: Booking[] }) {
  const { user, isLoggedIn, addNotification, playNotificationSound, isHost } = useAuth()

  // Calculate booked dates from existing bookings
  const bookedDates = useMemo(() => {
    const dates = new Set<string>()
    existingBookings
      .filter((b) => b.status === "confirmed" || b.status === "paid")
      .forEach((b) => {
        const start = startOfDay(new Date(b.checkIn))
        const end = startOfDay(new Date(b.checkOut))
        const days = eachDayOfInterval({ start, end: new Date(end.getTime() - 86400000) })
        days.forEach((d) => dates.add(format(d, "yyyy-MM-dd")))
      })
    return dates
  }, [existingBookings])

  const isDateBooked = (day: Date) => bookedDates.has(format(day, "yyyy-MM-dd"))
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [checkIn, setCheckIn] = useState<Date | null>(null)
  const [checkOut, setCheckOut] = useState<Date | null>(null)
  const [guests, setGuests] = useState(1)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [notes, setNotes] = useState("")
  const [showConfetti, setShowConfetti] = useState(false)
  const [stepTransition, setStepTransition] = useState(false)

  const today = startOfDay(new Date())

  // Pre-fill from logged-in user
  useEffect(() => {
    if (user && !name) {
      setName(user.name)
      setEmail(user.email)
      if (user.phone) setPhone(user.phone)
    }
  }, [user, name])

  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const firstDayOffset = getDay(startOfMonth(currentMonth))

  const handleDayClick = (day: Date) => {
    if (isBefore(day, today)) return
    if (isDateBooked(day)) return
    if (!checkIn || (checkIn && checkOut)) {
      setCheckIn(day)
      setCheckOut(null)
    } else {
      if (isBefore(day, checkIn)) {
        setCheckIn(day)
        setCheckOut(null)
      } else {
        // Check if any date in range is booked
        const rangeDays = eachDayOfInterval({ start: checkIn, end: day })
        const hasBlockedDate = rangeDays.some((d) => isDateBooked(d))
        if (hasBlockedDate) {
          toast.error("Some dates in this range are already booked")
          return
        }
        setCheckOut(day)
      }
    }
  }

  const isInRange = (day: Date) => {
    if (!checkIn || !checkOut) return false
    return isAfter(day, checkIn) && isBefore(day, checkOut)
  }

  const nights = checkIn && checkOut ? calculateNights(checkIn.toISOString(), checkOut.toISOString()) : 0
  const total = nights * NIGHTLY_RATE

  const lastBookingId = useRef("")

  const animateStep = (newStep: 1 | 2 | 3) => {
    setStepTransition(true)
    setTimeout(() => {
      setStep(newStep)
      setStepTransition(false)
    }, 150)
  }

  const handleSubmit = () => {
    if (!checkIn || !checkOut || !name || !phone) {
      toast.error("Please fill in all required fields")
      return
    }

    const id = generateId()
    const vCode = generateVerificationCode()
    lastBookingId.current = id

    const booking: Booking = {
      id,
      guestName: name,
      guestPhone: phone,
      guestEmail: email,
      checkIn: checkIn.toISOString(),
      checkOut: checkOut.toISOString(),
      guests,
      nights,
      totalPrice: total,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      notes,
      postedToSocial: false,
      verificationCode: vCode,
      verified: false,
    }

    onBookingCreated?.(booking)

    // Send notification to hosts
    addNotification({
      type: 'booking',
      title: 'New Booking!',
      message: `${name} booked ${nights} night${nights > 1 ? 's' : ''} (${format(checkIn, "MMM d")} - ${format(checkOut, "MMM d")}) - ${formatCurrency(total)}`,
      bookingId: id,
    })

    // Play notification sound
    playNotificationSound()

    toast.success("Booking Confirmed! Pay cash on arrival.", {
      description: `Booking ID: ${booking.id}`,
      duration: 8000,
    })

    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 3500)
    animateStep(3)
  }

  return (
    <section className="py-12 bg-secondary/50 min-h-[80vh]">
      <Confetti active={showConfetti} />

      <div className="max-w-3xl mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-10 animate-reveal-up">
          <h2 className="font-serif text-3xl sm:text-4xl text-foreground mb-3 text-balance">
            Check Availability
          </h2>
          <p className="text-muted-foreground text-sm">
            {formatCurrency(NIGHTLY_RATE)} per night - Cash Only
          </p>
        </div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[
            { num: 1, label: "Dates" },
            { num: 2, label: "Details" },
            { num: 3, label: "Done" },
          ].map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (s.num === 1) animateStep(1)
                  if (s.num === 2 && checkIn && checkOut) animateStep(2)
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all active:scale-95 ${
                  step >= s.num
                    ? "bg-foreground text-card shadow-md"
                    : "bg-card text-muted-foreground border border-border"
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  step > s.num ? "bg-primary text-primary-foreground" : "bg-card/20"
                }`}>
                  {step > s.num ? <Check className="w-3 h-3" /> : s.num}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < 2 && <div className={`w-8 h-px transition-colors ${step > s.num ? 'bg-foreground' : 'bg-border'}`} />}
            </div>
          ))}
        </div>

        {/* Step container with transition */}
        <div className={`transition-all duration-150 ${stepTransition ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}`}>

          {/* Step 1: Calendar */}
          {step === 1 && (
            <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 animate-scale-in">
              <div className="flex items-center justify-between mb-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
                  className="rounded-full w-10 h-10 text-foreground hover:bg-secondary active:scale-90 transition-all"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <h3 className="text-base font-semibold text-foreground">
                  {format(currentMonth, "MMMM yyyy")}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="rounded-full w-10 h-10 text-foreground hover:bg-secondary active:scale-90 transition-all"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-2">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d} className="text-center text-xs font-medium text-muted-foreground py-2">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayOffset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {monthDays.map((day) => {
                  const isPast = isBefore(day, today) && !isSameDay(day, today)
                  const booked = isDateBooked(day)
                  const isCheckIn = checkIn && isSameDay(day, checkIn)
                  const isCheckOut = checkOut && isSameDay(day, checkOut)
                  const isRange = isInRange(day)
                  const isCurrentMonth = isSameMonth(day, currentMonth)
                  const isDisabled = isPast || booked

                  return (
                    <button
                      key={day.toISOString()}
                      disabled={isDisabled}
                      onClick={() => handleDayClick(day)}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm font-medium transition-all relative ${
                        booked
                          ? "text-destructive/40 cursor-not-allowed bg-destructive/5"
                          : isPast
                          ? "text-muted-foreground/30 cursor-not-allowed"
                          : isCheckIn || isCheckOut
                          ? "bg-foreground text-card shadow-md scale-110"
                          : isRange
                          ? "bg-foreground/10 text-foreground"
                          : isCurrentMonth
                          ? "text-foreground hover:bg-secondary hover:scale-105 cursor-pointer active:scale-90"
                          : "text-muted-foreground"
                      }`}
                      aria-label={`${format(day, "MMMM d, yyyy")}${booked ? " - Booked" : ""}`}
                      title={booked ? "Not available - already booked" : undefined}
                    >
                      {format(day, "d")}
                      {booked && (
                        <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <svg width="16" height="16" viewBox="0 0 16 16" className="text-destructive/50">
                            <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Legend */}
              {bookedDates.size > 0 && (
                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded bg-destructive/5 flex items-center justify-center">
                      <svg width="10" height="10" viewBox="0 0 16 16" className="text-destructive/50">
                        <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </div>
                    Not Available
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded bg-foreground" />
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded bg-foreground/10" />
                    <span>In Range</span>
                  </div>
                </div>
              )}

              {/* Selected dates row */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <div className={`flex-1 flex items-center gap-3 rounded-xl p-4 transition-all ${checkIn ? 'bg-primary/10 border border-primary/20' : 'bg-secondary'}`}>
                  <CalendarDays className={`w-4 h-4 shrink-0 ${checkIn ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Check In</div>
                    <div className={`font-semibold text-sm ${checkIn ? 'text-primary' : 'text-foreground'}`}>
                      {checkIn ? format(checkIn, "EEE, MMM d") : "Select date"}
                    </div>
                  </div>
                </div>
                <div className={`flex-1 flex items-center gap-3 rounded-xl p-4 transition-all ${checkOut ? 'bg-primary/10 border border-primary/20' : 'bg-secondary'}`}>
                  <CalendarDays className={`w-4 h-4 shrink-0 ${checkOut ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Check Out</div>
                    <div className={`font-semibold text-sm ${checkOut ? 'text-primary' : 'text-foreground'}`}>
                      {checkOut ? format(checkOut, "EEE, MMM d") : "Select date"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Guest selector */}
              <div className="mt-3 flex items-center justify-between bg-secondary rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Guests</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-card transition-all active:scale-90"
                    aria-label="Remove guest"
                  >
                    -
                  </button>
                  <span className="text-base font-bold text-foreground w-6 text-center">{guests}</span>
                  <button
                    onClick={() => setGuests(Math.min(4, guests + 1))}
                    className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-foreground hover:bg-card transition-all active:scale-90"
                    aria-label="Add guest"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Price summary */}
              {nights > 0 && (
                <div className="mt-5 bg-primary/5 border border-primary/10 rounded-xl p-5 animate-scale-in">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">{formatCurrency(NIGHTLY_RATE)} x {nights} night{nights > 1 ? "s" : ""}</span>
                    <span className="text-foreground font-medium">{formatCurrency(total)}</span>
                  </div>
                  <div className="border-t border-primary/10 pt-3 flex items-center justify-between">
                    <span className="font-bold text-foreground">Total</span>
                    <span className="text-xl font-bold text-primary">{formatCurrency(total)}</span>
                  </div>
                </div>
              )}

              <Button
                size="lg"
                disabled={!checkIn || !checkOut}
                onClick={() => animateStep(2)}
                className="w-full mt-5 bg-foreground text-card hover:bg-foreground/90 rounded-full py-6 text-sm font-medium gap-2 active:scale-[0.98] transition-all animate-pulse-glow"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* Step 2: Guest Details */}
          {step === 2 && (
            <div className="bg-card rounded-2xl border border-border p-6 sm:p-8 animate-scale-in">
              <h3 className="text-xl font-serif text-foreground mb-6">Your Details</h3>

              {isLoggedIn && (
                <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 mb-5 text-sm animate-scale-in">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-primary font-medium">Signed in as {user?.name} - details pre-filled!</span>
                </div>
              )}

              <div className="space-y-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Phone Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-muted-foreground" />
                  <Textarea
                    placeholder="Special requests (optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="pl-11 pt-4 rounded-xl text-sm bg-secondary border-border min-h-[90px] text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="mt-5 bg-secondary rounded-xl p-4">
                <div className="flex justify-between text-sm text-muted-foreground mb-2">
                  <span>{checkIn && format(checkIn, "MMM d")} - {checkOut && format(checkOut, "MMM d")}</span>
                  <span>{nights} night{nights > 1 ? "s" : ""} | {guests} guest{guests > 1 ? "s" : ""}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-foreground">Total (Cash)</span>
                  <span className="font-bold text-primary text-xl">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="flex gap-3 mt-5">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => animateStep(1)}
                  className="flex-1 rounded-full py-6 text-sm text-foreground border-border active:scale-95 transition-all"
                >
                  Back
                </Button>
                <Button
                  size="lg"
                  onClick={handleSubmit}
                  disabled={!name || !phone}
                  className="flex-[2] bg-foreground text-card hover:bg-foreground/90 rounded-full py-6 text-sm font-medium gap-2 active:scale-[0.98] transition-all animate-pulse-glow"
                >
                  <Check className="w-4 h-4" />
                  Confirm Booking
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 3 && (
            <div className="bg-card rounded-2xl border border-border p-8 text-center animate-scale-in">
              <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-5 animate-bounce">
                <PartyPopper className="w-8 h-8 text-primary-foreground" />
              </div>
              <h3 className="font-serif text-2xl text-foreground mb-2">Booking Confirmed!</h3>
              <p className="text-muted-foreground text-sm mb-2">
                Pay {formatCurrency(total)} cash when you arrive
              </p>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(lastBookingId.current)
                  toast.success("Booking ID copied!")
                }}
                className="inline-flex items-center gap-2 bg-secondary rounded-full px-4 py-1.5 mb-4 text-xs text-muted-foreground hover:bg-secondary/80 transition-all active:scale-95"
              >
                <span className="font-mono font-medium text-foreground">{lastBookingId.current}</span>
                <Copy className="w-3 h-3" />
              </button>

              {/* QR Verification Code */}
              <div className="bg-primary/5 border border-primary/10 rounded-2xl p-5 mb-5 animate-scale-in" style={{ animationDelay: "0.2s" }}>
                <p className="text-xs font-medium text-primary mb-3 uppercase tracking-wider">Check-In Verification Code</p>
                <QRCode data={existingBookings.find(b => b.id === lastBookingId.current)?.verificationCode || "XXXX-XXXX"} size={160} />
                <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed">
                  Show this QR code to your host on arrival. They will scan it to verify your booking, similar to a ride-share verification.
                </p>
              </div>

              <div className="bg-secondary rounded-xl p-5 text-left space-y-2.5 mb-6 text-sm">
                {[
                  { label: "Guest", value: name },
                  { label: "Check In", value: checkIn ? format(checkIn, "MMM d, yyyy") : "" },
                  { label: "Check Out", value: checkOut ? format(checkOut, "MMM d, yyyy") : "" },
                  { label: "Guests", value: String(guests) },
                ].map((row) => (
                  <div key={row.label} className="flex justify-between">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium text-foreground">{row.value}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2.5 flex justify-between">
                  <span className="font-bold text-foreground">Total (Cash)</span>
                  <span className="font-bold text-primary text-lg">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-5">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    if (!checkIn || !checkOut) return
                    const startStr = format(checkIn, "yyyyMMdd")
                    const endStr = format(checkOut, "yyyyMMdd")
                    const title = encodeURIComponent("Stay at Paul & Bev's Place")
                    const details = encodeURIComponent(`Booking ID: ${lastBookingId.current}\nPay ${formatCurrency(total)} cash on arrival.\n${guests} guest(s).`)
                    window.open(`https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startStr}/${endStr}&details=${details}`, "_blank")
                  }}
                  className="flex-1 rounded-full py-5 text-sm text-foreground border-border active:scale-95 transition-all"
                >
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  Add to Calendar
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    if (!checkIn || !checkOut) return
                    const printWindow = window.open("", "_blank", "width=400,height=600")
                    if (!printWindow) return
                    printWindow.document.write(`
                      <!DOCTYPE html><html><head><title>Booking ${lastBookingId.current}</title>
                      <style>body{font-family:'Segoe UI',sans-serif;padding:40px;max-width:380px;margin:0 auto;color:#1a1a1a}
                      h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:0 0 20px;color:#666;font-weight:normal}
                      .divider{border-top:1px dashed #ccc;margin:16px 0}.row{display:flex;justify-content:space-between;margin:8px 0;font-size:14px}
                      .row .label{color:#666}.total{font-size:20px;font-weight:bold}
                      .badge{display:inline-block;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;background:#fef3cd;color:#856404}
                      .footer{text-align:center;margin-top:30px;font-size:12px;color:#999}</style></head>
                      <body><h1>Paul & Bev's Place</h1><h2>Booking Confirmation</h2>
                      <div class="divider"></div>
                      <div class="row"><span class="label">Booking ID</span><span>${lastBookingId.current}</span></div>
                      <div class="row"><span class="label">Guest</span><span>${name}</span></div>
                      <div class="row"><span class="label">Phone</span><span>${phone}</span></div>
                      <div class="row"><span class="label">Check In</span><span>${format(checkIn, "MMM d, yyyy")}</span></div>
                      <div class="row"><span class="label">Check Out</span><span>${format(checkOut, "MMM d, yyyy")}</span></div>
                      <div class="row"><span class="label">Guests</span><span>${guests}</span></div>
                      <div class="row"><span class="label">Nights</span><span>${nights}</span></div>
                      <div class="divider"></div>
                      <div class="row total"><span>Total</span><span>${formatCurrency(total)}</span></div>
                      <div style="margin-top:12px"><span class="badge">Cash Only - Pay on Arrival</span></div>
                      <div class="footer"><p>Thank you for booking!</p><p>Paul & Bev's Place</p></div>
                      <script>window.onload=function(){window.print()}<\/script></body></html>
                    `)
                    printWindow.document.close()
                  }}
                  className="flex-1 rounded-full py-5 text-sm text-foreground border-border active:scale-95 transition-all"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print Receipt
                </Button>
              </div>

              <Button
                size="lg"
                onClick={() => {
                  setCheckIn(null)
                  setCheckOut(null)
                  setName(user?.name || "")
                  setPhone(user?.phone || "")
                  setEmail(user?.email || "")
                  setNotes("")
                  setGuests(1)
                  animateStep(1)
                }}
                className="bg-foreground text-card hover:bg-foreground/90 rounded-full px-8 py-5 text-sm font-medium gap-2 active:scale-[0.98] transition-all"
              >
                Book Another Stay
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
