"use client"

import Link from "next/link"
import {
  Wifi, Car, UtensilsCrossed, Wind, ShowerHead, Tv, Lock,
  Mountain, Bed, Bath, Ruler, Users, Banknote, ArrowRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatCurrency, NIGHTLY_RATE } from "@/lib/booking-store"

const highlights = [
  { icon: Bed, label: "3 Bedrooms", desc: "Comfortable beds with fresh linens" },
  { icon: Bath, label: "Private Bath", desc: "Hot shower and clean towels" },
  { icon: UtensilsCrossed, label: "Full Kitchen", desc: "Cook your own meals" },
  { icon: Mountain, label: "Garden View", desc: "Tropical balcony views" },
]

const amenities = [
  { icon: Wifi, label: "Free WiFi" },
  { icon: Car, label: "Free Parking" },
  { icon: UtensilsCrossed, label: "Full Kitchen" },
  { icon: Wind, label: "Air Conditioning" },
  { icon: ShowerHead, label: "Hot Shower" },
  { icon: Tv, label: "Flat-Screen TV" },
  { icon: Lock, label: "24hr Security" },
  { icon: Mountain, label: "Garden View" },
  { icon: Bed, label: "Comfortable Beds" },
  { icon: Bath, label: "Private Bathroom" },
  { icon: Ruler, label: "Spacious Rooms" },
  { icon: UtensilsCrossed, label: "Dining Area" },
]

export function OverviewSection() {
  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        {/* Highlights grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {highlights.map((h, i) => (
            <div
              key={h.label}
              className="bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-default group"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-3 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <h.icon className="w-5 h-5" />
              </div>
              <h3 className="text-foreground font-semibold text-sm mb-1">{h.label}</h3>
              <p className="text-muted-foreground text-xs leading-relaxed">{h.desc}</p>
            </div>
          ))}
        </div>

        {/* Two column: About + Price card */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: About & Amenities */}
          <div className="flex-1 min-w-0">
            <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-5">About This Property</h2>
            <div className="space-y-4 text-muted-foreground text-sm leading-relaxed mb-10">
              <p>
                {"Welcome to Sevelle Meadows 2 - Paul & Bev's Place, a beautifully maintained entire home in the heart of Spanish Town, St. Catherine, Jamaica. This spacious property offers a warm Caribbean experience with all the comforts of home."}
              </p>
              <p>
                {"The home features multiple bedrooms with comfortable beds, air conditioning, and scenic views. Enjoy a fully equipped kitchen with modern appliances, a cozy living room with leather sofa, and a private balcony overlooking lush tropical greenery."}
              </p>
              <p>
                {"Ideal for families, couples, or small groups looking for an authentic Jamaican stay. Your hosts Paul and Bev are dedicated to making your stay memorable."}
              </p>
            </div>

            <h3 className="font-serif text-xl sm:text-2xl text-foreground mb-5">Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
              {amenities.map((a) => (
                <div key={a.label} className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3 hover:bg-primary/5 hover:border-primary/20 transition-all active:scale-95 cursor-default">
                  <a.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground text-sm">{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Sticky price card */}
          <div className="lg:w-[320px] shrink-0">
            <div className="lg:sticky lg:top-24">
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="text-xs text-muted-foreground uppercase tracking-wider mb-2">From</div>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-foreground">{formatCurrency(NIGHTLY_RATE)}</span>
                  <span className="text-muted-foreground text-sm">/night</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-5">
                  <Banknote className="w-3.5 h-3.5" />
                  Cash Only - Pay on Arrival
                </div>

                <div className="space-y-3 mb-5 text-sm">
                  {[
                    { label: "Property Type", value: "Entire Home" },
                    { label: "Bedrooms", value: "3" },
                    { label: "Bathrooms", value: "1" },
                    { label: "Max Guests", value: "4" },
                    { label: "Check-in", value: "From 2 PM" },
                    { label: "Check-out", value: "Until 11 AM" },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="text-foreground font-medium">{row.value}</span>
                    </div>
                  ))}
                </div>

                <Link href="/book">
                  <Button
                    size="lg"
                    className="w-full bg-foreground text-card hover:bg-foreground/90 rounded-full py-5 text-sm font-medium gap-2 active:scale-[0.98] transition-all animate-pulse-glow"
                  >
                    Reserve Now
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <p className="text-[11px] text-muted-foreground text-center mt-3">Instant confirmation</p>
              </div>

              {/* Score mini card */}
              <div className="bg-card border border-border rounded-2xl p-5 mt-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-foreground flex items-center justify-center shrink-0">
                  <span className="text-card font-bold text-lg">9.2</span>
                </div>
                <div>
                  <div className="text-foreground font-semibold text-sm">Exceptional</div>
                  <div className="text-muted-foreground text-xs">Guests love this place</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
