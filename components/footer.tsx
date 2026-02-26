"use client"

import Link from "next/link"
import { Instagram, Facebook, Banknote, DollarSign } from "lucide-react"
import { formatCurrency, NIGHTLY_RATE } from "@/lib/booking-store"

export function Footer() {
  return (
    <footer className="bg-foreground text-card py-14 pb-24 lg:pb-14">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10 mb-10">
          {/* Brand */}
          <div className="max-w-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-full bg-card flex items-center justify-center">
                <span className="text-foreground font-serif text-xs font-bold">P&B</span>
              </div>
              <span className="font-serif text-lg">{"Paul & Bev's Place"}</span>
            </div>
            <p className="text-card/50 text-sm leading-relaxed">
              Your cozy Caribbean home away from home in Spanish Town, Jamaica.
            </p>
          </div>

          {/* Links */}
          <div className="flex gap-16">
            <div>
              <h4 className="text-xs uppercase tracking-wider text-card/40 font-medium mb-3">Navigate</h4>
              <div className="flex flex-col gap-2">
                {[
                  { label: "Our Rooms", href: "/rooms" },
                  { label: "Book Now", href: "/book" },
                  { label: "Reviews", href: "/reviews" },
                  { label: "Contact", href: "/contact" },
                ].map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="text-card/60 hover:text-card text-sm text-left transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs uppercase tracking-wider text-card/40 font-medium mb-3">Info</h4>
              <div className="flex flex-col gap-2 text-card/60 text-sm">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5" />
                  {formatCurrency(NIGHTLY_RATE)}/night
                </div>
                <div className="flex items-center gap-2">
                  <Banknote className="w-3.5 h-3.5" />
                  Cash Only
                </div>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-xs uppercase tracking-wider text-card/40 font-medium mb-3">Follow Us</h4>
            <div className="flex gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-card/20 flex items-center justify-center text-card/50 hover:text-card hover:border-card/50 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-card/20 flex items-center justify-center text-card/50 hover:text-card hover:border-card/50 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-card/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-card/30 text-xs">
            {"Paul & Bev's Place. All rights reserved."}
          </p>
          <p className="text-card/30 text-xs">
            Spanish Town, St. Catherine, Jamaica
          </p>
        </div>
      </div>
    </footer>
  )
}
