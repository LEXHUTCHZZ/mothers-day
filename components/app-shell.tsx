"use client"

import { useState, useCallback, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { AuthModal } from "@/components/auth-modal"
import { NotificationPanel } from "@/components/notification-panel"
import { MyBookings } from "@/components/my-bookings"
import { LoadingScreen } from "@/components/loading-screen"
import { ChatbotWidget } from "@/components/chatbot-widget"
import { useBookings } from "@/lib/booking-context"

export function AppShell({ children }: { children: React.ReactNode }) {
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showMyBookings, setShowMyBookings] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [showLoader, setShowLoader] = useState(true)
  const { bookings } = useBookings()

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("pb-loaded")) {
      setLoaded(true)
      setShowLoader(false)
    }
  }, [])

  const handleLoaded = useCallback(() => {
    setLoaded(true)
    if (typeof window !== "undefined") sessionStorage.setItem("pb-loaded", "1")
    setTimeout(() => setShowLoader(false), 600)
  }, [])

  return (
    <>
      {showLoader && <LoadingScreen onFinished={handleLoaded} />}
      <div className={`${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-500`}>
        <Navigation
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenNotifications={() => setShowNotifications(true)}
          onOpenMyBookings={() => setShowMyBookings(true)}
        />
        <main className="min-h-screen bg-background pt-16 pb-20 lg:pb-0">
          {children}
        </main>
        <ChatbotWidget />

        {/* Modals */}
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
        <NotificationPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
        <MyBookings isOpen={showMyBookings} onClose={() => setShowMyBookings(false)} bookings={bookings} />
      </div>
    </>
  )
}
