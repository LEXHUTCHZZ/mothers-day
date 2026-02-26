"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X, Bell, BellRing, User, LogOut, CalendarDays, Shield, Home, ImageIcon, Star, Phone, KeyRound, Scan } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"

const navLinks = [
  { label: "Home", href: "/", icon: Home },
  { label: "Rooms", href: "/rooms", icon: ImageIcon },
  { label: "Book Now", href: "/book", icon: CalendarDays },
  { label: "Reviews", href: "/reviews", icon: Star },
  { label: "Contact", href: "/contact", icon: Phone },
]

export function Navigation({
  onOpenAuth,
  onOpenNotifications,
  onOpenMyBookings,
}: {
  onOpenAuth: () => void
  onOpenNotifications: () => void
  onOpenMyBookings: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const { user, isLoggedIn, isAdmin, isHost, logout, unreadCount } = useAuth()
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3.5">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center transition-transform group-hover:scale-110 group-active:scale-95">
              <span className="text-primary-foreground font-serif text-sm font-bold">P&B</span>
            </div>
            <span className="font-serif text-lg text-foreground tracking-tight hidden sm:inline">{"Paul & Bev's"}</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all active:scale-95 ${
                  isActive(link.href)
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-secondary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right buttons */}
          <div className="hidden lg:flex items-center gap-2">
            {isLoggedIn ? (
              <>
                {/* Notifications bell for hosts */}
                {isHost && (
                  <button
                    onClick={onOpenNotifications}
                    className="relative w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground hover:bg-secondary/80 transition-all active:scale-95"
                    aria-label="Notifications"
                  >
                    {unreadCount > 0 ? (
                      <BellRing className="w-4 h-4 animate-bounce" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive rounded-full text-[9px] font-bold text-primary-foreground flex items-center justify-center animate-pulse">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                )}

                {/* My Bookings - guests only */}
                {!isHost && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onOpenMyBookings}
                    className="rounded-full text-foreground hover:text-primary transition-all active:scale-95"
                  >
                    <CalendarDays className="w-4 h-4 mr-1.5" />
                    My Bookings
                  </Button>
                )}

                {/* Verify Guest - hosts only */}
                {isHost && (
                  <Link href="/verify">
                    <Button
                      size="sm"
                      className={`rounded-full px-4 py-2 text-sm font-medium active:scale-95 transition-all ${
                        pathname === "/verify"
                          ? "bg-accent text-accent-foreground"
                          : "bg-accent/10 text-accent-foreground hover:bg-accent hover:text-card"
                      }`}
                    >
                      <Scan className="w-3.5 h-3.5 mr-1.5" />
                      Verify Guest
                    </Button>
                  </Link>
                )}

                {/* Dashboard link (Bev only) */}
                {isAdmin && (
                  <Link href="/dashboard">
                    <Button
                      size="sm"
                      className={`rounded-full px-4 py-2 text-sm font-medium active:scale-95 transition-all ${
                        pathname === "/dashboard"
                          ? "bg-primary text-primary-foreground"
                          : "bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5 mr-1.5" />
                      Dashboard
                    </Button>
                  </Link>
                )}

                {/* Change password */}
                <button
                  onClick={onOpenAuth}
                  className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all active:scale-95"
                  aria-label="Change password"
                  title="Change password"
                >
                  <KeyRound className="w-4 h-4" />
                </button>

                {/* User avatar + logout */}
                <div className="flex items-center gap-2 ml-1">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-semibold text-xs">
                      {user?.name.split(" ").map((n) => n[0]).join("").toUpperCase()}
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-destructive/10 transition-all active:scale-95"
                    aria-label="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onOpenAuth}
                  className="text-sm text-foreground hover:text-primary transition-all rounded-full"
                >
                  Sign In
                </Button>
                <Button
                  size="sm"
                  onClick={onOpenAuth}
                  className="bg-foreground text-card hover:bg-foreground/90 rounded-full px-5 py-2 text-sm font-medium active:scale-95 transition-all"
                >
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile right buttons */}
          <div className="lg:hidden flex items-center gap-2">
            {isLoggedIn && isHost && (
              <button
                onClick={onOpenNotifications}
                className="relative w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-foreground"
                aria-label="Notifications"
              >
                {unreadCount > 0 ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive rounded-full text-[9px] font-bold text-primary-foreground flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="text-foreground"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {isOpen && (
          <div className="lg:hidden bg-card border-t border-border px-6 pb-6 animate-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 w-full text-left py-3.5 text-base font-medium border-b border-border/50 transition-colors active:bg-secondary/50 ${
                  isActive(link.href) ? "text-primary" : "text-foreground hover:text-primary"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}

            {isLoggedIn ? (
              <>
                {!isHost && (
                  <button
                    onClick={() => { onOpenMyBookings(); setIsOpen(false) }}
                    className="flex items-center gap-3 w-full text-left py-3.5 text-foreground text-base font-medium border-b border-border/50 hover:text-primary transition-colors"
                  >
                    <CalendarDays className="w-4 h-4" />
                    My Bookings
                  </button>
                )}
                {isHost && (
                  <Link
                    href="/verify"
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center gap-3 w-full text-left py-3.5 text-base font-medium border-b border-border/50 transition-colors ${isActive("/verify") ? "text-accent" : "text-foreground hover:text-accent"}`}
                  >
                    <Scan className="w-4 h-4" />
                    Verify Guest
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 w-full text-left py-3.5 text-primary text-base font-medium border-b border-border/50"
                  >
                    <Shield className="w-4 h-4" />
                    Dashboard
                  </Link>
                )}
                <button
                  onClick={() => { onOpenAuth(); setIsOpen(false) }}
                  className="flex items-center gap-3 w-full text-left py-3.5 text-foreground text-base font-medium border-b border-border/50 hover:text-primary transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  Change Password
                </button>
                <button
                  onClick={() => { logout(); setIsOpen(false) }}
                  className="flex items-center gap-3 w-full text-left py-3.5 text-destructive text-base font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out ({user?.name})
                </button>
              </>
            ) : (
              <button
                onClick={() => { onOpenAuth(); setIsOpen(false) }}
                className="flex items-center gap-3 w-full text-left py-3.5 text-primary text-base font-medium"
              >
                <User className="w-4 h-4" />
                Sign In / Sign Up
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Bottom mobile nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden bg-card/95 backdrop-blur-md border-t border-border safe-area-inset-bottom">
        <div className="flex items-center justify-around py-2 pb-safe">
          {/* Home */}
          <Link href="/" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/") ? "text-primary" : "text-muted-foreground"}`}>
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-medium">Home</span>
          </Link>
          {/* Rooms */}
          <Link href="/rooms" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/rooms") ? "text-primary" : "text-muted-foreground"}`}>
            <ImageIcon className="w-5 h-5" />
            <span className="text-[10px] font-medium">Rooms</span>
          </Link>
          {/* Book */}
          <Link href="/book" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/book") ? "text-primary" : "text-muted-foreground"}`}>
            <CalendarDays className="w-5 h-5" />
            <span className="text-[10px] font-medium">Book</span>
          </Link>
          {/* Reviews or My Bookings */}
          {isLoggedIn && !isHost ? (
            <button
              onClick={onOpenMyBookings}
              className="flex flex-col items-center gap-0.5 px-3 py-1.5 text-muted-foreground hover:text-primary transition-colors active:scale-95"
            >
              <CalendarDays className="w-5 h-5" />
              <span className="text-[10px] font-medium">Bookings</span>
            </button>
          ) : (
            <Link href="/reviews" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/reviews") ? "text-primary" : "text-muted-foreground"}`}>
              <Star className="w-5 h-5" />
              <span className="text-[10px] font-medium">Reviews</span>
            </Link>
          )}
          {/* Dashboard or Contact */}
          {isAdmin ? (
            <Link href="/dashboard" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/dashboard") ? "text-primary" : "text-muted-foreground"}`}>
              <Shield className="w-5 h-5" />
              <span className="text-[10px] font-medium">Manage</span>
            </Link>
          ) : (
            <Link href="/contact" className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors active:scale-95 ${isActive("/contact") ? "text-primary" : "text-muted-foreground"}`}>
              <Phone className="w-5 h-5" />
              <span className="text-[10px] font-medium">Contact</span>
            </Link>
          )}
        </div>
      </nav>
    </>
  )
}
