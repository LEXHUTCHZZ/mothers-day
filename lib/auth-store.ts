export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: 'guest' | 'host'
  createdAt: string
}

export interface Notification {
  id: string
  type: 'booking' | 'review' | 'system'
  title: string
  message: string
  read: boolean
  createdAt: string
  bookingId?: string
}

// Default host accounts
export const DEFAULT_HOSTS: User[] = [
  {
    id: 'host-bev',
    name: 'Bev',
    email: 'bev@paulandbev.com',
    phone: '+1 (876) 555-0123',
    role: 'host',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'host-paul',
    name: 'Paul',
    email: 'paul@paulandbev.com',
    phone: '+1 (876) 555-0124',
    role: 'host',
    createdAt: new Date().toISOString(),
  },
]

// Only Bev has admin access
export const ADMIN_USER_ID = 'host-bev'

export function isAdmin(user: User | null): boolean {
  return user?.id === ADMIN_USER_ID
}

export function isHost(user: User | null): boolean {
  return user?.role === 'host'
}

export function generateUserId(): string {
  return `USR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export function generateNotificationId(): string {
  return `NTF-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

// Default password for both hosts - they can change after login
export const DEFAULT_HOST_PASSWORD = '12345678'

// Demo credentials
export const DEMO_ACCOUNTS = [
  { email: 'bev@paulandbev.com', password: DEFAULT_HOST_PASSWORD, label: 'Bev (Admin Host)' },
  { email: 'paul@paulandbev.com', password: DEFAULT_HOST_PASSWORD, label: 'Paul (Host)' },
]
