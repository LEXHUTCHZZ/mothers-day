"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { MessageCircle, X, Send, CalendarDays, Search, HelpCircle, MapPin, Volume2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency, NIGHTLY_RATE } from "@/lib/booking-store"

interface ChatMessage {
  id: string
  from: "bot" | "user"
  text: string
  buttons?: QuickReply[]
}

interface QuickReply {
  label: string
  icon?: React.ReactNode
  action: string
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  from: "bot",
  text: "How may I help you today? I can assist with bookings, pricing, amenities, or anything about your stay at Paul & Bev's Place!",
  buttons: [
    { label: "Book a Stay", icon: <CalendarDays className="w-4 h-4" />, action: "book_today" },
    { label: "Check My Booking", icon: <Search className="w-4 h-4" />, action: "check_booking" },
    { label: "Ask a Question", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
    { label: "View Rooms", icon: <MapPin className="w-4 h-4" />, action: "view_rooms" },
  ],
}

function playGreetingSound() {
  try {
    const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()

    // Loud, friendly doorbell-like chime
    const playTone = (freq: number, start: number, dur: number, vol: number, type: OscillatorType = "sine") => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.type = type
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + start)
      gain.gain.setValueAtTime(vol, audioCtx.currentTime + start)
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + start + dur)
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.start(audioCtx.currentTime + start)
      osc.stop(audioCtx.currentTime + start + dur)
    }

    // First chime - bright and attention-grabbing
    playTone(880, 0, 0.3, 0.5, "sine")
    playTone(1100, 0, 0.3, 0.3, "triangle")
    // Second chime - slightly higher
    playTone(1047, 0.2, 0.4, 0.5, "sine")
    playTone(1320, 0.2, 0.4, 0.3, "triangle")
    // Third sparkle
    playTone(1320, 0.45, 0.5, 0.4, "sine")
    playTone(1568, 0.45, 0.5, 0.2, "triangle")
  } catch {
    // Audio not available
  }
}

function getBotResponse(action: string, userText?: string): ChatMessage {
  const id = `msg-${Date.now()}`

  switch (action) {
    case "book_today":
    case "book_tomorrow": {
      const day = action === "book_today" ? "today" : "tomorrow"
      return {
        id,
        from: "bot",
        text: `Great choice! To book for ${day}, head to the "Book Now" page and pick your dates. The rate is ${formatCurrency(NIGHTLY_RATE)}/night, cash only. You'll receive a QR verification code once your booking is confirmed!`,
        buttons: [
          { label: "Go to Booking", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
          { label: "Ask Something Else", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }
    }

    case "check_booking":
      return {
        id,
        from: "bot",
        text: "To check your booking, sign in with your account and tap 'My Bookings' in the navigation. You'll see your booking details, QR verification code, and status. Need your Booking ID? It starts with BK-.",
        buttons: [
          { label: "Book a Stay", icon: <CalendarDays className="w-4 h-4" />, action: "book_today" },
          { label: "Ask a Question", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }

    case "ask_question":
      return {
        id,
        from: "bot",
        text: "What would you like to know about?",
        buttons: [
          { label: "Pricing", action: "pricing" },
          { label: "What's Included", action: "amenities" },
          { label: "Location", icon: <MapPin className="w-4 h-4" />, action: "location" },
          { label: "How to Pay", action: "payment" },
          { label: "Check-In Process", action: "checkin" },
        ],
      }

    case "pricing":
      return {
        id,
        from: "bot",
        text: `Our nightly rate is ${formatCurrency(NIGHTLY_RATE)}/night. We accommodate up to 4 guests. Cash payment only, due on arrival. No hidden fees!`,
        buttons: [
          { label: "Book Now", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
          { label: "More Questions", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }

    case "amenities":
      return {
        id,
        from: "bot",
        text: "Your stay includes: Free WiFi, Free Parking, Full Kitchen, Air Conditioning, Hot Shower, Smart TV, 24hr Security, and Beautiful Views. Everything you need for a comfortable stay!",
        buttons: [
          { label: "View Rooms", action: "view_rooms" },
          { label: "Book Now", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
        ],
      }

    case "location":
      return {
        id,
        from: "bot",
        text: "We are located in a beautiful Caribbean neighbourhood in Spanish Town, Jamaica. Close to local attractions, restaurants, and beaches. Tap below for directions!",
        buttons: [
          { label: "View on Map", icon: <MapPin className="w-4 h-4" />, action: "open_map" },
          { label: "Book Now", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
        ],
      }

    case "payment":
      return {
        id,
        from: "bot",
        text: "We accept cash only. You pay when you arrive - no deposit required! Just book online, show your QR verification code, and pay. Simple and secure.",
        buttons: [
          { label: "Book Now", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
          { label: "More Questions", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }

    case "checkin":
      return {
        id,
        from: "bot",
        text: "When you arrive, show your QR verification code (found in 'My Bookings') to your host. They'll scan it to verify your booking - similar to how ride-share apps work. Quick and secure!",
        buttons: [
          { label: "Book Now", icon: <CalendarDays className="w-4 h-4" />, action: "go_book" },
          { label: "More Questions", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }

    case "view_rooms":
      if (typeof window !== "undefined") window.location.href = "/rooms"
      return {
        id,
        from: "bot",
        text: "Taking you to view our rooms!",
      }

    case "go_book":
      if (typeof window !== "undefined") window.location.href = "/book"
      return {
        id,
        from: "bot",
        text: "Taking you to the booking page!",
      }

    case "open_map":
      if (typeof window !== "undefined") window.open("https://maps.google.com", "_blank")
      return {
        id,
        from: "bot",
        text: "Map opened in a new tab! Anything else I can help with?",
        buttons: [
          { label: "Book a Stay", icon: <CalendarDays className="w-4 h-4" />, action: "book_today" },
          { label: "More Questions", icon: <HelpCircle className="w-4 h-4" />, action: "ask_question" },
        ],
      }

    default: {
      const lower = (userText || "").toLowerCase()
      if (lower.includes("price") || lower.includes("cost") || lower.includes("rate") || lower.includes("how much")) {
        return getBotResponse("pricing")
      }
      if (lower.includes("book") || lower.includes("reserve") || lower.includes("stay")) {
        return getBotResponse("book_today")
      }
      if (lower.includes("wifi") || lower.includes("amenity") || lower.includes("include") || lower.includes("kitchen") || lower.includes("parking")) {
        return getBotResponse("amenities")
      }
      if (lower.includes("where") || lower.includes("location") || lower.includes("address") || lower.includes("direction") || lower.includes("map")) {
        return getBotResponse("location")
      }
      if (lower.includes("pay") || lower.includes("cash") || lower.includes("card") || lower.includes("payment")) {
        return getBotResponse("payment")
      }
      if (lower.includes("qr") || lower.includes("check in") || lower.includes("checkin") || lower.includes("verif")) {
        return getBotResponse("checkin")
      }
      if (lower.includes("room") || lower.includes("photo") || lower.includes("gallery") || lower.includes("picture")) {
        return getBotResponse("view_rooms")
      }
      return {
        id,
        from: "bot",
        text: "Thanks for your message! I can help with booking, pricing, amenities, location, check-in process, and more. What would you like to know?",
        buttons: [
          { label: "Book a Stay", icon: <CalendarDays className="w-4 h-4" />, action: "book_today" },
          { label: "Pricing", action: "pricing" },
          { label: "What's Included", action: "amenities" },
          { label: "Check-In Process", action: "checkin" },
        ],
      }
    }
  }
}

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [inputText, setInputText] = useState("")
  const [hasAutoOpened, setHasAutoOpened] = useState(false)
  const [showPulse, setShowPulse] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-open the chatbot after loading screen finishes
  useEffect(() => {
    if (hasAutoOpened) return
    if (typeof window === "undefined") return

    // Check if loading has finished (session storage flag)
    const checkLoaded = () => {
      if (sessionStorage.getItem("pb-loaded") && !sessionStorage.getItem("pb-chatbot-greeted")) {
        setHasAutoOpened(true)
        sessionStorage.setItem("pb-chatbot-greeted", "1")
        // Small delay after loading screen fade-out
        setTimeout(() => {
          setIsOpen(true)
          setShowPulse(true)
          // Play the greeting notification sound
          playGreetingSound()
          setTimeout(() => setShowPulse(false), 3000)
        }, 1500)
      }
    }

    // Check immediately and then poll briefly (loading might just finish)
    checkLoaded()
    const interval = setInterval(checkLoaded, 500)
    return () => clearInterval(interval)
  }, [hasAutoOpened])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleQuickReply = useCallback((action: string) => {
    const response = getBotResponse(action)
    setMessages((prev) => [...prev, response])
  }, [])

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      from: "user",
      text: inputText.trim(),
    }
    const text = inputText.trim()
    setMessages((prev) => [...prev, userMsg])
    setInputText("")

    setTimeout(() => {
      const response = getBotResponse("free_text", text)
      setMessages((prev) => [...prev, response])
    }, 500)
  }, [inputText])

  return (
    <>
      {/* Chat button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true)
            if (!hasAutoOpened) playGreetingSound()
          }}
          className={`fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[60] w-14 h-14 rounded-full bg-foreground text-card shadow-xl hover:bg-foreground/90 transition-all flex items-center justify-center hover:scale-105 ${showPulse ? "animate-pulse-glow" : ""}`}
          aria-label="Open chat - How may I help you?"
        >
          <MessageCircle className="w-7 h-7" />
          {/* Attention dot */}
          <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-destructive rounded-full border-2 border-card animate-pulse" />
        </button>
      )}

      {/* Chat window */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-[60] w-[calc(100vw-2rem)] max-w-sm bg-card rounded-3xl shadow-2xl border border-border flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300" style={{ maxHeight: "min(560px, calc(100vh - 120px))" }}>
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 bg-foreground text-card rounded-t-3xl shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-card/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="font-semibold text-sm">{"Paul & Bev's Helper"}</div>
                <div className="flex items-center gap-1.5 text-xs text-card/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  Online now
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => playGreetingSound()}
                className="rounded-full text-card hover:bg-card/20 w-9 h-9"
                aria-label="Play sound"
              >
                <Volume2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="rounded-full text-card hover:bg-card/20 w-9 h-9"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id}>
                <div className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.from === "user"
                        ? "bg-foreground text-card rounded-br-md"
                        : "bg-secondary text-foreground rounded-bl-md"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>

                {msg.buttons && msg.from === "bot" && (
                  <div className="flex flex-wrap gap-2 mt-2 ml-1">
                    {msg.buttons.map((btn) => (
                      <button
                        key={btn.action}
                        onClick={() => handleQuickReply(btn.action)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-full border border-foreground/20 text-foreground bg-foreground/5 hover:bg-foreground/10 transition-colors active:scale-95"
                      >
                        {btn.icon}
                        {btn.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-border bg-card shrink-0">
            <div className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="rounded-full bg-secondary border-border text-foreground placeholder:text-muted-foreground py-5"
              />
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!inputText.trim()}
                className="rounded-full bg-foreground text-card hover:bg-foreground/90 w-10 h-10 shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
