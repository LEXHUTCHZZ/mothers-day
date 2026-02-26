"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import type { User, Notification } from "./auth-store"
import {
  DEFAULT_HOSTS, DEMO_ACCOUNTS, generateUserId, generateNotificationId,
  isAdmin as checkIsAdmin, isHost as checkIsHost, DEFAULT_HOST_PASSWORD
} from "./auth-store"

const SESSION_KEY = "pb-auth-user"

function persistUser(user: User | null) {
  if (typeof window === "undefined") return
  if (user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } else {
    sessionStorage.removeItem(SESSION_KEY)
  }
}

function restoreUser(): User | null {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as User
  } catch {
    return null
  }
}

interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  isAdmin: boolean
  isHost: boolean
  login: (email: string, password: string) => { success: boolean; error?: string }
  signup: (name: string, email: string, phone: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  changePassword: (currentPw: string, newPw: string) => { success: boolean; error?: string }
  notifications: Notification[]
  unreadCount: number
  addNotification: (n: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void
  markNotificationRead: (id: string) => void
  markAllRead: () => void
  playNotificationSound: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

// Store users and passwords in memory (demo purposes)
const userPasswords = new Map<string, string>()
const userStore = new Map<string, User>()

// Initialize hosts
DEFAULT_HOSTS.forEach((host) => {
  userStore.set(host.email, host)
})
// Set default passwords for hosts
DEMO_ACCOUNTS.forEach((acc) => {
  userPasswords.set(acc.email, acc.password)
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => restoreUser())
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Keep sessionStorage in sync whenever user changes
  useEffect(() => {
    persistUser(user)
  }, [user])

  const playNotificationSound = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      const playNote = (freq: number, start: number, dur: number) => {
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + start)
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime + start)
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + start + dur)
        osc.connect(gain)
        gain.connect(audioCtx.destination)
        osc.start(audioCtx.currentTime + start)
        osc.stop(audioCtx.currentTime + start + dur)
      }
      playNote(523.25, 0, 0.2)
      playNote(659.25, 0.15, 0.2)
      playNote(783.99, 0.3, 0.3)
    } catch {
      // Audio not available
    }
  }, [])

  const login = useCallback((email: string, password: string) => {
    const normalEmail = email.toLowerCase().trim()
    const storedPassword = userPasswords.get(normalEmail)
    if (!storedPassword || storedPassword !== password) {
      return { success: false, error: 'Invalid email or password' }
    }
    const foundUser = userStore.get(normalEmail)
    if (!foundUser) {
      return { success: false, error: 'User not found' }
    }
    setUser(foundUser)
    return { success: true }
  }, [])

  const signup = useCallback((name: string, email: string, phone: string, password: string) => {
    const normalEmail = email.toLowerCase().trim()
    if (userStore.has(normalEmail)) {
      return { success: false, error: 'An account with this email already exists' }
    }
    const newUser: User = {
      id: generateUserId(),
      name,
      email: normalEmail,
      phone,
      role: 'guest',
      createdAt: new Date().toISOString(),
    }
    userStore.set(normalEmail, newUser)
    userPasswords.set(normalEmail, password)
    setUser(newUser)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  const changePassword = useCallback((currentPw: string, newPw: string) => {
    if (!user) return { success: false, error: 'Not logged in' }
    const stored = userPasswords.get(user.email)
    if (stored !== currentPw) {
      return { success: false, error: 'Current password is incorrect' }
    }
    if (newPw.length < 6) {
      return { success: false, error: 'New password must be at least 6 characters' }
    }
    userPasswords.set(user.email, newPw)
    return { success: true }
  }, [user])

  const addNotification = useCallback((n: Omit<Notification, 'id' | 'read' | 'createdAt'>) => {
    const notification: Notification = {
      ...n,
      id: generateNotificationId(),
      read: false,
      createdAt: new Date().toISOString(),
    }
    setNotifications((prev) => [notification, ...prev])
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
  }, [])

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isAdmin: checkIsAdmin(user),
        isHost: checkIsHost(user),
        login,
        signup,
        logout,
        changePassword,
        notifications,
        unreadCount,
        addNotification,
        markNotificationRead,
        markAllRead,
        playNotificationSound,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
