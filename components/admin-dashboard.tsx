"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import {
  Plus, CalendarDays, Users, DollarSign, Check, X, Trash2,
  Instagram, Facebook, Share2, EyeOff, Lock, ChevronDown,
  ChevronUp, Phone, Mail, User, MessageSquare, Send, ImagePlus,
  Printer, Banknote, Star, CheckCircle2, XCircle, Shield, Camera
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  type Booking, type GalleryImage, type Review,
  NIGHTLY_RATE, formatCurrency, generateId, calculateNights
} from "@/lib/booking-store"
import { useAuth } from "@/lib/auth-context"
import { format } from "date-fns"

type AdminTab = "bookings" | "gallery" | "reviews"

export function AdminDashboard({
  bookings,
  setBookings,
  gallery,
  setGallery,
  reviews,
}: {
  bookings: Booking[]
  setBookings: (b: Booking[] | ((prev: Booking[]) => Booking[])) => void
  gallery: GalleryImage[]
  setGallery: (g: GalleryImage[] | ((prev: GalleryImage[]) => GalleryImage[])) => void
  reviews: Review[]
}) {
  const { isAdmin, isLoggedIn, user } = useAuth()
  const [activeTab, setActiveTab] = useState<AdminTab>("bookings")
  const [showCreate, setShowCreate] = useState(false)
  const [expandedBooking, setExpandedBooking] = useState<string | null>(null)

  // Create form state
  const [newName, setNewName] = useState("")
  const [newPhone, setNewPhone] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [newCheckIn, setNewCheckIn] = useState("")
  const [newCheckOut, setNewCheckOut] = useState("")
  const [newGuests, setNewGuests] = useState(1)
  const [newNotes, setNewNotes] = useState("")
  const [newDescription, setNewDescription] = useState("")

  // Image upload state
  const [newImageLabel, setNewImageLabel] = useState("")
  const [newImageDescription, setNewImageDescription] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleCreateBooking = () => {
    if (!newName || !newPhone || !newCheckIn || !newCheckOut) {
      toast.error("Please fill in name, phone, check-in, and check-out")
      return
    }

    const nights = calculateNights(newCheckIn, newCheckOut)
    const booking: Booking = {
      id: generateId(),
      guestName: newName,
      guestPhone: newPhone,
      guestEmail: newEmail,
      checkIn: newCheckIn,
      checkOut: newCheckOut,
      guests: newGuests,
      nights,
      totalPrice: nights * NIGHTLY_RATE,
      status: "confirmed",
      createdAt: new Date().toISOString(),
      notes: newNotes,
      postedToSocial: false,
    }

    setBookings([booking, ...bookings])
    setShowCreate(false)
    resetForm()
    toast.success(`Booking created for ${newName}!`)
  }

  const resetForm = () => {
    setNewName("")
    setNewPhone("")
    setNewEmail("")
    setNewCheckIn("")
    setNewCheckOut("")
    setNewGuests(1)
    setNewNotes("")
    setNewDescription("")
  }

  const handleMarkPaid = (id: string) => {
    setBookings(
      bookings.map((b) =>
        b.id === id ? { ...b, status: "paid" as const, paidAt: new Date().toISOString() } : b
      )
    )
    toast.success("Marked as Paid!")
  }

  const handleMarkCompleted = (id: string) => {
    setBookings(
      bookings.map((b) => (b.id === id ? { ...b, status: "completed" as const } : b))
    )
    toast.success("Booking completed! Guest can now leave a review.")
  }

  const handleCancel = (id: string) => {
    setBookings(bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)))
    toast.success("Booking cancelled")
  }

  const handleDelete = (id: string) => {
    setBookings(bookings.filter((b) => b.id !== id))
    toast.success("Booking removed")
  }

  const handlePrintReceipt = (booking: Booking) => {
    const receiptWindow = window.open("", "_blank", "width=400,height=600")
    if (!receiptWindow) {
      toast.error("Please allow popups to print receipts")
      return
    }
    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head><title>Receipt - ${booking.id}</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 40px; max-width: 380px; margin: 0 auto; color: #1a1a1a; }
        h1 { font-size: 22px; margin: 0 0 4px; }
        h2 { font-size: 16px; margin: 0 0 20px; color: #666; font-weight: normal; }
        .divider { border-top: 1px dashed #ccc; margin: 16px 0; }
        .row { display: flex; justify-content: space-between; margin: 8px 0; font-size: 14px; }
        .row .label { color: #666; }
        .total { font-size: 20px; font-weight: bold; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
        .paid { background: #d4f5e0; color: #1a7a5c; }
        .cash { background: #fef3cd; color: #856404; }
        .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
        @media print { body { padding: 20px; } }
      </style>
      </head>
      <body>
        <h1>Paul & Bev's Place</h1>
        <h2>Booking Receipt</h2>
        <div class="divider"></div>
        <div class="row"><span class="label">Booking ID</span><span>${booking.id}</span></div>
        <div class="row"><span class="label">Guest</span><span>${booking.guestName}</span></div>
        <div class="row"><span class="label">Phone</span><span>${booking.guestPhone}</span></div>
        <div class="row"><span class="label">Check In</span><span>${format(new Date(booking.checkIn), "MMM d, yyyy")}</span></div>
        <div class="row"><span class="label">Check Out</span><span>${format(new Date(booking.checkOut), "MMM d, yyyy")}</span></div>
        <div class="row"><span class="label">Guests</span><span>${booking.guests}</span></div>
        <div class="row"><span class="label">Nights</span><span>${booking.nights}</span></div>
        <div class="divider"></div>
        <div class="row"><span class="label">${formatCurrency(NIGHTLY_RATE)} x ${booking.nights} nights</span><span>${formatCurrency(booking.totalPrice)}</span></div>
        <div class="divider"></div>
        <div class="row total"><span>Total</span><span>${formatCurrency(booking.totalPrice)}</span></div>
        <div style="margin-top:12px">
          <span class="badge cash">Cash Only</span>
          ${booking.status === "paid" ? '<span class="badge paid" style="margin-left:6px">PAID</span>' : ""}
        </div>
        ${booking.paidAt ? `<div class="row" style="margin-top:12px"><span class="label">Paid On</span><span>${format(new Date(booking.paidAt), "MMM d, yyyy 'at' h:mm a")}</span></div>` : ""}
        <div class="footer">
          <p>Thank you for staying with us!</p>
          <p>Paul & Bev's Place</p>
        </div>
        <script>window.onload=function(){window.print()}<\/script>
      </body>
      </html>
    `)
    receiptWindow.document.close()
  }

  const handlePostToSocial = (booking: Booking) => {
    const postText = `New booking at Paul & Bev's Place! ${booking.guestName} is staying ${booking.nights} night${booking.nights > 1 ? "s" : ""}. Book your getaway today! ${formatCurrency(NIGHTLY_RATE)}/night. Cash only. #vacation #caribbean #travel #paulandbev`

    navigator.clipboard.writeText(postText).then(() => {
      setBookings(
        bookings.map((b) => (b.id === booking.id ? { ...b, postedToSocial: true } : b))
      )
      toast.success("Post copied! Open Instagram or Facebook to paste and share.", {
        duration: 6000,
      })
    }).catch(() => {
      toast.info("Social post generated! Share manually.", {
        description: postText,
        duration: 10000,
      })
      setBookings(
        bookings.map((b) => (b.id === booking.id ? { ...b, postedToSocial: true } : b))
      )
    })
  }

  const handleShareAll = () => {
    const confirmed = bookings.filter((b) => b.status === "confirmed" && !b.postedToSocial)
    if (confirmed.length === 0) {
      toast.info("No new bookings to share")
      return
    }

    const postText = `${confirmed.length} new booking${confirmed.length > 1 ? "s" : ""} at Paul & Bev's Place! Our cozy Caribbean rental is filling up. Book your getaway today! ${formatCurrency(NIGHTLY_RATE)}/night. Cash only. DM us to book! #vacation #caribbean #travel #paulandbev`

    navigator.clipboard.writeText(postText).then(() => {
      setBookings(
        bookings.map((b) =>
          b.status === "confirmed" && !b.postedToSocial ? { ...b, postedToSocial: true } : b
        )
      )
      toast.success("Post copied for all new bookings!")
    }).catch(() => {
      toast.info(postText, { duration: 10000 })
    })
  }

  // Image upload handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (ev) => {
        const src = ev.target?.result as string
        const label = newImageLabel.trim() || file.name.replace(/\.[^.]+$/, "")
        const newImage: GalleryImage = {
          id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          src,
          label,
          alt: `${newImageDescription.trim() || label} - Paul and Bev's Place`,
        }
        setGallery([...gallery, newImage])
        toast.success(`Photo "${label}" added to gallery!`)
      }
      reader.readAsDataURL(file)
    })

    setNewImageLabel("")
    setNewImageDescription("")
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (cameraInputRef.current) cameraInputRef.current.value = ""
  }

  const handleDeleteImage = (id: string) => {
    setGallery(gallery.filter((g) => g.id !== id))
    toast.success("Photo removed from gallery")
  }

  const confirmed = bookings.filter((b) => b.status === "confirmed" || b.status === "paid")
  const totalRevenue = bookings
    .filter((b) => b.status === "paid")
    .reduce((sum, b) => sum + b.totalPrice, 0)
  const expectedRevenue = confirmed.reduce((sum, b) => sum + b.totalPrice, 0)

  // Access control: Only Bev (admin) can see the dashboard
  if (!isLoggedIn || !isAdmin) {
    return (
      <div className="py-20 bg-background">
        <div className="max-w-md mx-auto px-6">
          <div className="bg-card rounded-2xl border border-border p-8 text-center animate-scale-in">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-5">
              <Shield className="w-7 h-7 text-primary" />
            </div>
            <h2 className="font-serif text-2xl text-foreground mb-1">Admin Area</h2>
            <p className="text-muted-foreground text-sm mb-2">
              {"Only Bev can access the admin dashboard."}
            </p>
            <p className="text-muted-foreground text-xs">
              {isLoggedIn
                ? `Signed in as ${user?.name} - you don't have admin access.`
                : "Please sign in as Bev to manage bookings."
              }
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8 bg-background min-h-[80vh]">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-serif text-2xl sm:text-3xl text-foreground">Dashboard</h2>
            </div>
            <p className="text-muted-foreground text-sm">Welcome back, Bev. Manage your bookings & property.</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: CalendarDays, value: confirmed.length, label: "Active", color: "text-primary" },
            { icon: Banknote, value: formatCurrency(totalRevenue), label: "Cash Received", color: "text-primary" },
            { icon: DollarSign, value: formatCurrency(expectedRevenue), label: "Expected", color: "text-primary" },
            { icon: Star, value: reviews.length, label: "Reviews", color: "text-primary" },
          ].map((stat) => (
            <div key={stat.label} className="bg-card rounded-2xl p-5 border border-border hover:shadow-md transition-shadow">
              <stat.icon className={`w-6 h-6 ${stat.color} mb-2`} />
              <div className="text-3xl font-bold text-foreground">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Tab navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {([
            { key: "bookings", label: "Bookings", icon: CalendarDays },
            { key: "gallery", label: "Photos", icon: ImagePlus },
            { key: "reviews", label: "Reviews", icon: Star },
          ] as const).map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "default" : "outline"}
              size="lg"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-6 py-5 text-base font-medium shrink-0 transition-all active:scale-95 ${
                activeTab === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground border-border"
              }`}
            >
              <tab.icon className="w-5 h-5 mr-2" />
              {tab.label}
            </Button>
          ))}
        </div>

        {/* ===== BOOKINGS TAB ===== */}
        {activeTab === "bookings" && (
          <>
            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 mb-8">
              <Button
                size="lg"
                onClick={() => setShowCreate(!showCreate)}
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6 text-lg font-semibold active:scale-95 transition-all"
              >
                <Plus className="w-6 h-6 mr-2" />
                New Booking
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleShareAll}
                className="rounded-full px-6 py-6 text-lg border-border text-foreground active:scale-95"
              >
                <Share2 className="w-5 h-5 mr-2" />
                Share All
              </Button>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full px-6 py-6 border-border text-foreground hover:bg-[#E1306C] hover:text-card hover:border-[#E1306C] active:scale-95"
                >
                  <Instagram className="w-5 h-5 mr-2" />
                  Instagram
                </Button>
              </a>
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full px-6 py-6 border-border text-foreground hover:bg-[#1877F2] hover:text-card hover:border-[#1877F2] active:scale-95"
                >
                  <Facebook className="w-5 h-5 mr-2" />
                  Facebook
                </Button>
              </a>
            </div>

            {/* Create booking form */}
            {showCreate && (
              <div className="bg-card rounded-3xl shadow-lg p-6 sm:p-8 mb-8 border border-primary/20 animate-in slide-in-from-top-2 duration-300">
                <h3 className="text-2xl font-serif text-foreground mb-6">Create New Booking</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      placeholder="Guest Name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="pl-12 py-5 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      placeholder="Phone Number"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="pl-12 py-5 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      placeholder="Email (optional)"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="pl-12 py-5 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div className="flex items-center gap-3 bg-secondary rounded-xl px-4 py-3 border border-border">
                    <Users className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground text-sm">Guests:</span>
                    <div className="flex items-center gap-2 ml-auto">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setNewGuests(Math.max(1, newGuests - 1))}
                        className="rounded-full w-8 h-8 text-foreground active:scale-90"
                      >
                        -
                      </Button>
                      <span className="font-bold text-foreground w-6 text-center">{newGuests}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setNewGuests(Math.min(4, newGuests + 1))}
                        className="rounded-full w-8 h-8 text-foreground active:scale-90"
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Check In</label>
                    <Input
                      type="date"
                      value={newCheckIn}
                      onChange={(e) => setNewCheckIn(e.target.value)}
                      className="py-5 rounded-xl bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Check Out</label>
                    <Input
                      type="date"
                      value={newCheckOut}
                      onChange={(e) => setNewCheckOut(e.target.value)}
                      className="py-5 rounded-xl bg-secondary border-border text-foreground"
                    />
                  </div>
                  <div className="sm:col-span-2 relative">
                    <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-muted-foreground" />
                    <Textarea
                      placeholder="Notes / Description (optional)"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      className="pl-12 pt-4 rounded-xl bg-secondary border-border min-h-[80px] text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                {newCheckIn && newCheckOut && (
                  <div className="mt-4 bg-primary/5 rounded-xl p-4 border border-primary/20 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        {calculateNights(newCheckIn, newCheckOut)} night{calculateNights(newCheckIn, newCheckOut) > 1 ? "s" : ""} x {formatCurrency(NIGHTLY_RATE)}
                      </span>
                      <span className="text-xl font-bold text-primary">
                        {formatCurrency(calculateNights(newCheckIn, newCheckOut) * NIGHTLY_RATE)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setShowCreate(false)
                      resetForm()
                    }}
                    className="flex-1 rounded-full py-6 text-foreground active:scale-95"
                  >
                    <X className="w-5 h-5 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    size="lg"
                    onClick={handleCreateBooking}
                    className="flex-[2] bg-primary text-primary-foreground hover:bg-primary/90 rounded-full py-6 font-semibold active:scale-[0.98]"
                  >
                    <Check className="w-5 h-5 mr-2" />
                    Create Booking
                  </Button>
                </div>
              </div>
            )}

            {/* Booking list */}
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <div className="bg-card rounded-2xl p-12 text-center border border-border">
                  <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground text-lg">No bookings yet</p>
                  <p className="text-muted-foreground text-sm mt-1">
                    {"Tap \"New Booking\" to create one"}
                  </p>
                </div>
              ) : (
                bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className={`bg-card rounded-2xl border transition-all ${
                      booking.status === "cancelled"
                        ? "border-destructive/30 opacity-60"
                        : booking.status === "paid"
                        ? "border-primary/40"
                        : booking.status === "completed"
                        ? "border-accent/40"
                        : "border-border hover:border-primary/30"
                    }`}
                  >
                    {/* Booking summary row */}
                    <button
                      onClick={() =>
                        setExpandedBooking(expandedBooking === booking.id ? null : booking.id)
                      }
                      className="w-full p-5 flex items-center gap-4 text-left active:bg-secondary/30 transition-colors rounded-2xl"
                    >
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                        booking.status === "paid" ? "bg-primary/20" :
                        booking.status === "completed" ? "bg-accent/20" :
                        booking.status === "cancelled" ? "bg-destructive/10" :
                        "bg-primary/10"
                      }`}>
                        {booking.status === "paid" ? (
                          <CheckCircle2 className="w-6 h-6 text-primary" />
                        ) : booking.status === "cancelled" ? (
                          <XCircle className="w-6 h-6 text-destructive" />
                        ) : (
                          <User className="w-6 h-6 text-primary" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-foreground truncate">
                            {booking.guestName}
                          </span>
                          <Badge
                            className={`text-xs rounded-full ${
                              booking.status === "paid"
                                ? "bg-primary/10 text-primary border-0"
                                : booking.status === "confirmed"
                                ? "bg-accent/20 text-accent-foreground border-0"
                                : booking.status === "completed"
                                ? "bg-primary/10 text-primary border-0"
                                : "bg-destructive/10 text-destructive border-0"
                            }`}
                          >
                            {booking.status === "paid" ? "Paid" :
                             booking.status === "confirmed" ? "Awaiting Payment" :
                             booking.status === "completed" ? "Completed" :
                             "Cancelled"}
                          </Badge>
                          {booking.postedToSocial && (
                            <Badge className="bg-[#E1306C]/10 text-[#E1306C] border-0 text-xs rounded-full">
                              Shared
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {format(new Date(booking.checkIn), "MMM d")} - {format(new Date(booking.checkOut), "MMM d")} | {booking.nights} night{booking.nights > 1 ? "s" : ""}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-bold text-foreground">{formatCurrency(booking.totalPrice)}</div>
                        {expandedBooking === booking.id ? (
                          <ChevronUp className="w-5 h-5 text-muted-foreground ml-auto mt-1" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-muted-foreground ml-auto mt-1" />
                        )}
                      </div>
                    </button>

                    {/* Expanded details */}
                    {expandedBooking === booking.id && (
                      <div className="px-5 pb-5 border-t border-border pt-4 animate-in slide-in-from-top-1 duration-200">
                        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                          <div>
                            <span className="text-muted-foreground">Phone</span>
                            <div className="font-medium text-foreground">{booking.guestPhone}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Email</span>
                            <div className="font-medium text-foreground">{booking.guestEmail || "N/A"}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Guests</span>
                            <div className="font-medium text-foreground">{booking.guests}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Booking ID</span>
                            <div className="font-medium text-foreground text-xs">{booking.id}</div>
                          </div>
                          {booking.paidAt && (
                            <div>
                              <span className="text-muted-foreground">Paid On</span>
                              <div className="font-medium text-foreground text-xs">
                                {format(new Date(booking.paidAt), "MMM d, yyyy")}
                              </div>
                            </div>
                          )}
                          {booking.notes && (
                            <div className="col-span-2">
                              <span className="text-muted-foreground">Notes</span>
                              <div className="font-medium text-foreground">{booking.notes}</div>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap gap-2">
                          {(booking.status === "confirmed") && (
                            <Button
                              size="sm"
                              onClick={() => handleMarkPaid(booking.id)}
                              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-5 active:scale-95"
                            >
                              <Banknote className="w-4 h-4 mr-1" />
                              Mark as Paid
                            </Button>
                          )}
                          {(booking.status === "paid") && (
                            <Button
                              size="sm"
                              onClick={() => handleMarkCompleted(booking.id)}
                              className="bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-5 active:scale-95"
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                              Complete Stay
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handlePrintReceipt(booking)}
                            className="rounded-full px-5 text-foreground border-border active:scale-95"
                          >
                            <Printer className="w-4 h-4 mr-1" />
                            Receipt
                          </Button>
                          {(booking.status === "confirmed" || booking.status === "paid") && !booking.postedToSocial && (
                            <Button
                              size="sm"
                              onClick={() => handlePostToSocial(booking)}
                              className="bg-[#E1306C] text-card hover:bg-[#E1306C]/90 rounded-full px-4 active:scale-95"
                            >
                              <Send className="w-4 h-4 mr-1" />
                              Post to Social
                            </Button>
                          )}
                          {booking.status === "confirmed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleCancel(booking.id)}
                              className="rounded-full px-4 text-destructive border-destructive/30 hover:bg-destructive/10 active:scale-95"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Cancel
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(booking.id)}
                            className="rounded-full px-4 text-destructive border-destructive/30 hover:bg-destructive/10 active:scale-95"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {/* ===== GALLERY TAB ===== */}
        {activeTab === "gallery" && (
          <>
            <div className="bg-card rounded-3xl shadow-lg p-6 sm:p-8 mb-8 border border-border">
              <h3 className="text-2xl font-serif text-foreground mb-2">Add Photos</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Upload images or take pictures to show guests
              </p>

              <div className="space-y-3">
                <Input
                  placeholder="Photo label (e.g. Kitchen, Garden)"
                  value={newImageLabel}
                  onChange={(e) => setNewImageLabel(e.target.value)}
                  className="py-5 rounded-xl bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                />
                <Textarea
                  placeholder="Photo description (optional)"
                  value={newImageDescription}
                  onChange={(e) => setNewImageDescription(e.target.value)}
                  className="rounded-xl bg-secondary border-border min-h-[70px] text-foreground placeholder:text-muted-foreground"
                />
                <div className="flex gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="gallery-upload"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="camera-capture"
                  />
                  <Button
                    size="lg"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6 py-5 font-semibold active:scale-95"
                  >
                    <ImagePlus className="w-5 h-5 mr-2" />
                    Upload Photos
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => cameraInputRef.current?.click()}
                    className="rounded-xl px-6 py-5 font-semibold text-foreground border-border active:scale-95"
                  >
                    <Camera className="w-5 h-5 mr-2" />
                    Take Photo
                  </Button>
                </div>
              </div>
            </div>

            {/* Gallery grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((img) => (
                <div
                  key={img.id}
                  className="relative group aspect-square rounded-2xl overflow-hidden border border-border hover:shadow-lg transition-all"
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/40 transition-colors flex items-center justify-center">
                    <Button
                      size="icon"
                      variant="secondary"
                      onClick={() => handleDeleteImage(img.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full bg-card/90 text-destructive hover:bg-destructive hover:text-card active:scale-90"
                      aria-label={`Delete ${img.label}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 bg-card/90 backdrop-blur-sm px-3 py-2">
                    <span className="text-sm font-medium text-foreground">{img.label}</span>
                  </div>
                </div>
              ))}
            </div>

            {gallery.length === 0 && (
              <div className="bg-card rounded-2xl p-12 text-center border border-border">
                <ImagePlus className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-lg">No photos yet</p>
                <p className="text-muted-foreground text-sm mt-1">Upload or take some photos of your place</p>
              </div>
            )}
          </>
        )}

        {/* ===== REVIEWS TAB ===== */}
        {activeTab === "reviews" && (
          <>
            {reviews.length === 0 ? (
              <div className="bg-card rounded-2xl p-12 text-center border border-border">
                <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-lg">No reviews yet</p>
                <p className="text-muted-foreground text-sm mt-1">
                  Guests can leave reviews after their stay is completed
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review.id} className="bg-card rounded-2xl p-6 border border-border hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-primary font-semibold">
                          {review.guestName.split(" ").map((n) => n[0]).join("")}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-foreground">{review.guestName}</span>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(review.createdAt), "MMM d, yyyy")}
                          </span>
                        </div>
                        <div className="flex gap-0.5 mb-2">
                          {Array.from({ length: review.stars }).map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                          ))}
                        </div>
                        <p className="text-foreground leading-relaxed">{review.text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
