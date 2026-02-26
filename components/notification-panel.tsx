"use client"

import { X, Bell, BellRing, Check, CheckCheck, CalendarDays, Star, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { formatDistanceToNow } from "date-fns"

export function NotificationPanel({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const { notifications, markNotificationRead, markAllRead, unreadCount } = useAuth()

  if (!isOpen) return null

  const getIcon = (type: string) => {
    switch (type) {
      case 'booking': return <CalendarDays className="w-4 h-4 text-primary" />
      case 'review': return <Star className="w-4 h-4 text-accent" />
      default: return <Info className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <div className="fixed inset-0 z-[150] flex items-start justify-end p-4 pt-20">
      <div
        className="absolute inset-0 bg-foreground/20 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative bg-card rounded-2xl shadow-2xl border border-border w-full max-w-sm overflow-hidden animate-in slide-in-from-right-4 fade-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            {unreadCount > 0 ? (
              <BellRing className="w-5 h-5 text-primary animate-bounce" />
            ) : (
              <Bell className="w-5 h-5 text-muted-foreground" />
            )}
            <h3 className="font-semibold text-foreground text-sm">
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-xs bg-primary text-primary-foreground rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllRead}
                className="text-xs text-muted-foreground hover:text-foreground rounded-full h-7 px-2"
              >
                <CheckCheck className="w-3.5 h-3.5 mr-1" />
                Read all
              </Button>
            )}
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Close notifications"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Notification list */}
        <div className="max-h-[60vh] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell className="w-10 h-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">No notifications yet</p>
              <p className="text-muted-foreground text-xs mt-1">
                {"You'll be notified when bookings come in"}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={`w-full text-left px-5 py-4 hover:bg-secondary/50 transition-colors flex items-start gap-3 ${
                    !n.read ? 'bg-primary/5' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    !n.read ? 'bg-primary/10' : 'bg-secondary'
                  }`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${!n.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {n.title}
                      </span>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                    <span className="text-[10px] text-muted-foreground/70 mt-1 block">
                      {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {n.read && (
                    <Check className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0 mt-1" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
