"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CalendarDays, Users, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency, NIGHTLY_RATE } from "@/lib/booking-store"
import {
  format, addMonths, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isBefore, isSameDay, startOfDay, getDay, isAfter
} from "date-fns"

export function HeroSection() {
  const [showCalendar, setShowCalendar] = useState(false)
  const [calendarTarget, setCalendarTarget] = useState<"checkin" | "checkout">("checkin")
  const [checkIn, setCheckIn] = useState<Date | null>(null)
  const [checkOut, setCheckOut] = useState<Date | null>(null)
  const [guests, setGuests] = useState(2)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const today = startOfDay(new Date())

  const monthDays = useMemo(() => {
    const start = startOfMonth(currentMonth)
    const end = endOfMonth(currentMonth)
    return eachDayOfInterval({ start, end })
  }, [currentMonth])

  const firstDayOffset = getDay(startOfMonth(currentMonth))

  const handleDayClick = (day: Date) => {
    if (isBefore(day, today)) return
    if (calendarTarget === "checkin") {
      setCheckIn(day)
      if (checkOut && isBefore(checkOut, day)) setCheckOut(null)
      setCalendarTarget("checkout")
    } else {
      if (checkIn && isBefore(day, checkIn)) {
        setCheckIn(day)
        setCheckOut(null)
      } else {
        setCheckOut(day)
        setShowCalendar(false)
      }
    }
  }

  const isInRange = (day: Date) => {
    if (!checkIn || !checkOut) return false
    return isAfter(day, checkIn) && isBefore(day, checkOut)
  }

  const goToBook = "/book"

  return (
    <section id="home" className="relative bg-background pt-20 pb-32 sm:pb-40 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 pt-8 lg:pt-16">

          {/* Left: Text content */}
          <div className="flex-1 max-w-xl lg:max-w-none">
            <p className="text-sm font-medium text-muted-foreground tracking-wider uppercase mb-4 animate-reveal-up">
              Spanish Town, Jamaica
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-foreground leading-tight mb-6 text-balance animate-reveal-up" style={{ animationDelay: "0.1s" }}>
              {"Hey there! Ready to "}
              <span className="font-serif font-normal text-primary">Book</span>
              {" your "}
              <span className="italic">Stay</span>
              {"?"}
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-md animate-reveal-up" style={{ animationDelay: "0.2s" }}>
              {"A cozy Caribbean home away from home. 3 bedrooms, full kitchen, and warm hospitality by Paul & Bev."}
            </p>
            <Link
              href={goToBook}
              className="inline-flex items-center gap-2 text-foreground font-medium hover:text-primary transition-all group active:scale-95 animate-reveal-up"
              style={{ animationDelay: "0.3s" }}
            >
              Explore Now
              <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
            </Link>
          </div>

          {/* Right: Property photo */}
          <div className="flex-1 w-full max-w-md lg:max-w-lg xl:max-w-xl animate-reveal-up" style={{ animationDelay: "0.15s" }}>
            <div className="relative aspect-[4/5] sm:aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl hover:shadow-3xl transition-shadow duration-500 group">
              <Image
                src="/images/living-room.jpg"
                alt="Paul and Bev's cozy Caribbean vacation rental living room"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating booking card - overlapping bottom */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-full max-w-4xl px-4 sm:px-6 z-20">
        <div className="bg-card rounded-2xl shadow-xl border border-border p-5 sm:p-6">
          {/* Tabs-like row */}
          <div className="flex items-center gap-6 mb-5 border-b border-border pb-4">
            <button className="flex items-center gap-2 text-foreground font-medium text-sm border-b-2 border-foreground pb-1">
              <CalendarDays className="w-4 h-4" />
              Stay
            </button>
            <span className="text-sm text-muted-foreground">
              {formatCurrency(NIGHTLY_RATE)}/night
            </span>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              Cash Only
            </span>
          </div>

          {/* Booking fields row */}
          <div className="flex flex-col sm:flex-row items-stretch gap-3 sm:gap-0 relative">
            {/* Check In */}
            <button
              onClick={() => {
                setCalendarTarget("checkin")
                setShowCalendar(!showCalendar || calendarTarget !== "checkin")
              }}
              className="flex-1 text-left px-4 py-3 sm:border-r border-border hover:bg-secondary/50 rounded-xl sm:rounded-none sm:rounded-l-xl transition-colors"
            >
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-0.5">
                Check In
              </div>
              <div className="text-foreground font-semibold text-base">
                {checkIn ? format(checkIn, "EEE, d MMM") : "Select date"}
              </div>
            </button>

            {/* Check Out */}
            <button
              onClick={() => {
                setCalendarTarget("checkout")
                setShowCalendar(!showCalendar || calendarTarget !== "checkout")
              }}
              className="flex-1 text-left px-4 py-3 sm:border-r border-border hover:bg-secondary/50 transition-colors"
            >
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-0.5">
                Check Out
              </div>
              <div className="text-foreground font-semibold text-base">
                {checkOut ? format(checkOut, "EEE, d MMM") : "Select date"}
              </div>
            </button>

            {/* Guests */}
            <div className="flex-1 flex items-center justify-between px-4 py-3 sm:border-r border-border">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-0.5">
                  Guests
                </div>
                <div className="text-foreground font-semibold text-base">
                  {String(guests).padStart(2, "0")} Guest{guests > 1 ? "s" : ""}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                  aria-label="Remove guest"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setGuests(Math.min(4, guests + 1))}
                  className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                  aria-label="Add guest"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Book Button */}
            <div className="flex items-center pl-3 sm:pl-4">
              <Link href={goToBook}>
                <Button
                  size="lg"
                  className="bg-foreground text-card hover:bg-foreground/90 rounded-full px-6 sm:px-8 py-6 text-sm font-medium gap-2 whitespace-nowrap active:scale-95 transition-all animate-pulse-glow"
                >
                  Book Now
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Inline calendar dropdown */}
          {showCalendar && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, -1))}
                  className="rounded-full w-9 h-9 text-foreground hover:bg-secondary"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <h3 className="text-sm font-semibold text-foreground">
                  {format(currentMonth, "MMMM yyyy")}
                </h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="rounded-full w-9 h-9 text-foreground hover:bg-secondary"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-1">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                  <div key={d} className="text-center text-[11px] font-medium text-muted-foreground py-1">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: firstDayOffset }).map((_, i) => (
                  <div key={`e-${i}`} />
                ))}
                {monthDays.map((day) => {
                  const isPast = isBefore(day, today) && !isSameDay(day, today)
                  const isCI = checkIn && isSameDay(day, checkIn)
                  const isCO = checkOut && isSameDay(day, checkOut)
                  const inRange = isInRange(day)
                  const isCurrent = isSameMonth(day, currentMonth)

                  return (
                    <button
                      key={day.toISOString()}
                      disabled={isPast}
                      onClick={() => handleDayClick(day)}
                      className={`aspect-square rounded-lg flex items-center justify-center text-sm transition-all ${
                        isPast
                          ? "text-muted-foreground/30 cursor-not-allowed"
                          : isCI || isCO
                          ? "bg-foreground text-card font-semibold"
                          : inRange
                          ? "bg-foreground/10 text-foreground"
                          : isCurrent
                          ? "text-foreground hover:bg-secondary cursor-pointer"
                          : "text-muted-foreground"
                      }`}
                      aria-label={format(day, "MMMM d, yyyy")}
                    >
                      {format(day, "d")}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
