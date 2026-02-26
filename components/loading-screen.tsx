"use client"

import { useState, useEffect } from "react"

const STATUS_MESSAGES = [
  "Warming up the island breeze...",
  "Preparing your paradise...",
  "Setting up the veranda...",
  "Picking fresh mangoes...",
  "Tuning the reggae playlist...",
  "Almost there, one love...",
  "Welcome to Jamaica!",
]

export function LoadingScreen({ onFinished }: { onFinished: () => void }) {
  const [progress, setProgress] = useState(0)
  const [fadeOut, setFadeOut] = useState(false)
  const [statusIdx, setStatusIdx] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setTimeout(() => setFadeOut(true), 400)
          setTimeout(() => onFinished(), 1100)
          return 100
        }
        const increment = prev < 30 ? 2 : prev < 60 ? 3 : prev < 85 ? 2 : 1
        return Math.min(100, prev + increment)
      })
    }, 40)
    return () => clearInterval(timer)
  }, [onFinished])

  // Update status message based on progress
  useEffect(() => {
    const idx = Math.min(
      STATUS_MESSAGES.length - 1,
      Math.floor((progress / 100) * STATUS_MESSAGES.length)
    )
    setStatusIdx(idx)
  }, [progress])

  return (
    <div
      className={`fixed inset-0 z-[500] flex flex-col items-center justify-center bg-background transition-all duration-700 ${
        fadeOut ? "opacity-0 scale-110" : "opacity-100 scale-100"
      }`}
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-20"
            style={{
              width: `${6 + (i % 4) * 4}px`,
              height: `${6 + (i % 4) * 4}px`,
              background: i % 3 === 0 ? "var(--primary)" : i % 3 === 1 ? "var(--accent)" : "#FED100",
              left: `${10 + (i * 7.3) % 80}%`,
              top: `${15 + (i * 11.7) % 70}%`,
              animation: `float ${3 + (i % 3)}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
      </div>

      {/* Jamaica House SVG Icon */}
      <div className="relative mb-6 animate-float">
        <svg
          width="140"
          height="140"
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-xl"
        >
          {/* Outer ring */}
          <circle cx="70" cy="70" r="66" fill="none" stroke="var(--primary)" strokeWidth="1.5" opacity="0.3" />
          <circle
            cx="70"
            cy="70"
            r="66"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeDasharray={`${progress * 4.15} 415`}
            strokeLinecap="round"
            className="transition-all duration-200"
            transform="rotate(-90 70 70)"
          />

          {/* Inner background circle */}
          <circle cx="70" cy="70" r="58" fill="var(--primary)" opacity="0.05" />

          {/* Sun with animated rays */}
          <circle cx="100" cy="32" r="7" fill="#FED100" opacity="0.8" />
          <circle cx="100" cy="32" r="4.5" fill="#FED100" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
            const rad = (angle * Math.PI) / 180
            const x1 = 100 + Math.cos(rad) * 9
            const y1 = 32 + Math.sin(rad) * 9
            const x2 = 100 + Math.cos(rad) * 13
            const y2 = 32 + Math.sin(rad) * 13
            return (
              <line
                key={angle}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FED100"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.6"
              >
                <animate
                  attributeName="opacity"
                  values="0.3;0.8;0.3"
                  dur="2s"
                  begin={`${angle / 360}s`}
                  repeatCount="indefinite"
                />
              </line>
            )
          })}

          {/* Palm tree */}
          <path d="M32 95 L36 62" stroke="#8B6914" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M36 62 C29 54 22 56 19 58" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M36 62 C30 52 24 49 21 50" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M36 62 C34 50 32 46 29 44" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M36 62 C40 52 42 48 41 44" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M36 62 C42 54 46 52 48 53" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* Coconuts */}
          <circle cx="34" cy="60" r="2" fill="#8B6914" />
          <circle cx="38" cy="61" r="2" fill="#8B6914" />

          {/* House - larger and more detailed */}
          {/* Foundation */}
          <rect x="48" y="94" width="44" height="3" rx="1" fill="var(--foreground)" opacity="0.15" />
          
          {/* House walls */}
          <rect x="50" y="66" width="40" height="28" rx="2" fill="var(--card)" stroke="var(--foreground)" strokeWidth="1.5" />
          
          {/* Roof */}
          <path d="M44 68 L70 45 L96 68" fill="var(--primary)" stroke="var(--primary)" strokeWidth="1.5" strokeLinejoin="round" />
          
          {/* Roof ridge line */}
          <line x1="70" y1="45" x2="70" y2="48" stroke="var(--foreground)" strokeWidth="1" opacity="0.2" />

          {/* Jamaica flag decorative band */}
          <rect x="50" y="63" width="13" height="4" rx="0.5" fill="#009B3A" opacity="0.9" />
          <rect x="63" y="63" width="14" height="4" rx="0.5" fill="#FED100" opacity="0.9" />
          <rect x="77" y="63" width="13" height="4" rx="0.5" fill="var(--foreground)" opacity="0.35" />

          {/* Door */}
          <rect x="63" y="77" width="14" height="17" rx="1.5" fill="var(--accent)" stroke="var(--foreground)" strokeWidth="1" />
          <circle cx="74" cy="87" r="1.5" fill="var(--foreground)" />
          {/* Door arch */}
          <path d="M63 77 Q70 72 77 77" fill="var(--accent)" stroke="var(--foreground)" strokeWidth="1" opacity="0.5" />

          {/* Left window with shutters */}
          <rect x="53" y="72" width="8" height="8" rx="1" fill="var(--primary)" opacity="0.2" stroke="var(--foreground)" strokeWidth="1" />
          <line x1="57" y1="72" x2="57" y2="80" stroke="var(--foreground)" strokeWidth="0.75" />
          <line x1="53" y1="76" x2="61" y2="76" stroke="var(--foreground)" strokeWidth="0.75" />
          {/* Window glow */}
          <rect x="53.5" y="72.5" width="3.25" height="3.25" fill="#FED100" opacity="0.15" />

          {/* Right window with shutters */}
          <rect x="79" y="72" width="8" height="8" rx="1" fill="var(--primary)" opacity="0.2" stroke="var(--foreground)" strokeWidth="1" />
          <line x1="83" y1="72" x2="83" y2="80" stroke="var(--foreground)" strokeWidth="0.75" />
          <line x1="79" y1="76" x2="87" y2="76" stroke="var(--foreground)" strokeWidth="0.75" />
          {/* Window glow */}
          <rect x="83.5" y="72.5" width="3.25" height="3.25" fill="#FED100" opacity="0.15" />

          {/* Ground/grass strokes */}
          <path d="M22 97 Q45 93 70 97 Q95 93 118 97" stroke="var(--primary)" strokeWidth="1.5" fill="none" opacity="0.3" />
          <path d="M28 99 Q55 96 70 99 Q85 96 112 99" stroke="var(--primary)" strokeWidth="1" fill="none" opacity="0.2" />

          {/* Small flowers near house */}
          <circle cx="47" cy="93" r="1.5" fill="#E8699A" opacity="0.7" />
          <circle cx="94" cy="92" r="1.5" fill="#E8699A" opacity="0.7" />
          <circle cx="44" cy="91" r="1" fill="#FED100" opacity="0.6" />
          <circle cx="97" cy="91" r="1" fill="#FED100" opacity="0.6" />
        </svg>
      </div>

      {/* Brand */}
      <h1 className="font-serif text-3xl sm:text-4xl text-foreground mb-1.5 animate-reveal-up text-balance">
        {"Paul & Bev's Place"}
      </h1>
      <p className="text-muted-foreground text-sm mb-1 animate-reveal-up" style={{ animationDelay: "0.1s" }}>
        Spanish Town, Jamaica
      </p>

      {/* Jamaica flag colors bar */}
      <div className="flex items-center gap-1 mb-8 animate-reveal-up" style={{ animationDelay: "0.15s" }}>
        <div className="w-5 h-1 rounded-full bg-[#009B3A]" />
        <div className="w-5 h-1 rounded-full bg-[#FED100]" />
        <div className="w-5 h-1 rounded-full bg-foreground/40" />
      </div>

      {/* Progress bar */}
      <div className="w-52 sm:w-64 animate-reveal-up" style={{ animationDelay: "0.2s" }}>
        <div className="h-1.5 bg-border rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-150 ease-out"
            style={{
              width: `${progress}%`,
              background: `linear-gradient(90deg, #009B3A, #FED100, var(--primary))`,
            }}
          />
        </div>
        <div className="flex items-center justify-between mt-2.5">
          <span className="text-[11px] text-muted-foreground transition-all duration-300">
            {STATUS_MESSAGES[statusIdx]}
          </span>
          <span className="text-[11px] font-mono text-muted-foreground/60 tabular-nums">{progress}%</span>
        </div>
      </div>
    </div>
  )
}
