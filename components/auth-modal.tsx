"use client"

import { useState } from "react"
import { X, Mail, Lock, User, Phone, ArrowRight, Shield, KeyRound, Eye, EyeOff, Check, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { useAuth } from "@/lib/auth-context"

type ModalView = "login" | "signup" | "change-password"

export function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { login, signup, changePassword, isLoggedIn, user, isAdmin, isHost } = useAuth()
  const [view, setView] = useState<ModalView>("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loginAttempts, setLoginAttempts] = useState(0)
  const [lockoutUntil, setLockoutUntil] = useState<number | null>(null)

  // Change password fields
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [confirmPw, setConfirmPw] = useState("")

  if (!isOpen) return null

  const effectiveView = isLoggedIn ? "change-password" : view
  const isLockedOut = lockoutUntil && Date.now() < lockoutUntil

  const handleLogin = () => {
    if (isLockedOut) {
      const seconds = Math.ceil(((lockoutUntil ?? 0) - Date.now()) / 1000)
      toast.error(`Too many attempts. Try again in ${seconds}s`)
      return
    }
    if (!email || !password) {
      toast.error("Please enter your email and password")
      return
    }
    setIsLoading(true)
    // Simulate server delay for security
    setTimeout(() => {
      const result = login(email, password)
      setIsLoading(false)
      if (result.success) {
        setLoginAttempts(0)
        setLockoutUntil(null)
        toast.success(`Welcome back, ${email.split("@")[0]}!`)
        onClose()
        resetForm()
      } else {
        const newAttempts = loginAttempts + 1
        setLoginAttempts(newAttempts)
        if (newAttempts >= 5) {
          setLockoutUntil(Date.now() + 30000) // 30 second lockout
          toast.error("Too many failed attempts. Locked for 30 seconds.")
        } else {
          toast.error(result.error || "Invalid credentials")
        }
      }
    }, 800)
  }

  const handleSignup = () => {
    if (!name || !email || !password) {
      toast.error("Please fill in all required fields")
      return
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters")
      return
    }
    // Block guests from registering with host emails
    const lower = email.toLowerCase().trim()
    if (lower === "bev@paulandbev.com" || lower === "paul@paulandbev.com") {
      toast.error("This email is reserved for hosts")
      return
    }
    setIsLoading(true)
    setTimeout(() => {
      const result = signup(name, email, phone, password)
      setIsLoading(false)
      if (result.success) {
        toast.success("Account created! Welcome aboard!")
        onClose()
        resetForm()
      } else {
        toast.error(result.error || "Signup failed")
      }
    }, 800)
  }

  const handleChangePassword = () => {
    if (!currentPw || !newPw || !confirmPw) {
      toast.error("Please fill in all fields")
      return
    }
    if (newPw !== confirmPw) {
      toast.error("New passwords do not match")
      return
    }
    if (newPw.length < 6) {
      toast.error("Password must be at least 6 characters")
      return
    }
    setIsLoading(true)
    setTimeout(() => {
      const result = changePassword(currentPw, newPw)
      setIsLoading(false)
      if (result.success) {
        toast.success("Password updated successfully!")
        setCurrentPw("")
        setNewPw("")
        setConfirmPw("")
        onClose()
      } else {
        toast.error(result.error || "Failed to change password")
      }
    }, 600)
  }

  const resetForm = () => {
    setEmail("")
    setPassword("")
    setName("")
    setPhone("")
    setShowPw(false)
    setView("login")
    setCurrentPw("")
    setNewPw("")
    setConfirmPw("")
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={() => { onClose(); resetForm() }}
      />

      <div className="relative bg-card rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
        <div className="h-1.5 bg-primary" />

        <div className="p-6 sm:p-8">
          {/* Close button */}
          <button
            onClick={() => { onClose(); resetForm() }}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Logo & Header */}
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-serif text-sm font-bold">P&B</span>
            </div>
            <div>
              <h2 className="font-serif text-xl text-foreground">
                {effectiveView === "login" ? "Welcome Back" : effectiveView === "signup" ? "Create Account" : "Change Password"}
              </h2>
              <p className="text-muted-foreground text-xs">
                {effectiveView === "login"
                  ? "Sign in with your email and password"
                  : effectiveView === "signup"
                  ? "Register as a guest to book your stay"
                  : `Signed in as ${user?.name}${isAdmin ? " (Admin)" : isHost ? " (Host)" : ""}`}
              </p>
            </div>
          </div>

          {/* CHANGE PASSWORD */}
          {effectiveView === "change-password" && (
            <>
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-3 mb-4 flex items-start gap-2">
                <Shield className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground">
                  {"For security, please change your default password. Your new password must be at least 6 characters."}
                </p>
              </div>
              <div className="space-y-3">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="Current Password"
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    className="pl-11 pr-10 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPw ? "Hide" : "Show"}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="New Password (min 6 characters)"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="relative">
                  <Check className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="Confirm New Password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleChangePassword()}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>
              <Button
                size="lg"
                disabled={isLoading}
                onClick={handleChangePassword}
                className="w-full mt-5 bg-foreground text-card hover:bg-foreground/90 rounded-full py-6 text-sm font-medium gap-2 transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-card/30 border-t-card rounded-full animate-spin" />
                ) : (
                  <>
                    Update Password
                    <KeyRound className="w-4 h-4" />
                  </>
                )}
              </Button>
            </>
          )}

          {/* LOGIN */}
          {effectiveView === "login" && (
            <>
              {isLockedOut && (
                <div className="bg-destructive/5 border border-destructive/10 rounded-xl p-3 mb-4 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  <p className="text-xs text-destructive">
                    Too many failed login attempts. Please wait 30 seconds before trying again.
                  </p>
                </div>
              )}
              <div className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="email"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className="pl-11 pr-10 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPw ? "Hide password" : "Show password"}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                size="lg"
                disabled={isLoading || !!isLockedOut}
                onClick={handleLogin}
                className="w-full mt-5 bg-foreground text-card hover:bg-foreground/90 rounded-full py-6 text-sm font-medium gap-2 transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-card/30 border-t-card rounded-full animate-spin" />
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <div className="text-center mt-5">
                <button
                  onClick={() => setView("signup")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {"Don't have an account? "}<span className="font-medium text-primary">Sign Up</span>
                </button>
              </div>

              {/* Subtle host info - no auto-fill buttons */}
              <div className="mt-6 pt-4 border-t border-border">
                <p className="text-[11px] text-muted-foreground/50 text-center leading-relaxed">
                  {"Hosts: Sign in with your registered email and password. Guests: Create an account to book."}
                </p>
              </div>
            </>
          )}

          {/* SIGNUP */}
          {effectiveView === "signup" && (
            <>
              <div className="space-y-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="name"
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Phone (optional)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="tel"
                  />
                </div>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-11 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="email"
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPw ? "text" : "password"}
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSignup()}
                    className="pl-11 pr-10 py-5 rounded-xl text-sm bg-secondary border-border text-foreground placeholder:text-muted-foreground"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPw ? "Hide" : "Show"}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                size="lg"
                disabled={isLoading}
                onClick={handleSignup}
                className="w-full mt-5 bg-foreground text-card hover:bg-foreground/90 rounded-full py-6 text-sm font-medium gap-2 transition-all active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-card/30 border-t-card rounded-full animate-spin" />
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>

              <div className="text-center mt-4">
                <button
                  onClick={() => setView("login")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {"Already have an account? "}<span className="font-medium text-primary">Sign In</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
