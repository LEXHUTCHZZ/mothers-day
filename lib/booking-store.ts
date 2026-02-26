export interface Review {
  id: string
  bookingId: string
  guestName: string
  stars: number
  text: string
  createdAt: string
}

export interface GalleryImage {
  id: string
  src: string
  label: string
  alt: string
}

export interface Booking {
  id: string
  guestName: string
  guestPhone: string
  guestEmail: string
  checkIn: string
  checkOut: string
  guests: number
  nights: number
  totalPrice: number
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'paid'
  createdAt: string
  notes: string
  postedToSocial: boolean
  paidAt?: string
  verificationCode: string
  verified?: boolean
  verifiedAt?: string
  verifiedBy?: string
}

export function generateVerificationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return `${code.slice(0, 4)}-${code.slice(4)}`
}

export const NIGHTLY_RATE = 8174

export const DEFAULT_GALLERY: GalleryImage[] = [
  { id: '1', src: '/images/room-1.jpg', label: 'Green Bedroom', alt: 'Cozy bedroom with mint green walls and comfortable bed' },
  { id: '2', src: '/images/blue-bedroom.jpg', label: 'Blue Bedroom', alt: 'Bright bedroom with blue floral bedding and blue curtains' },
  { id: '3', src: '/images/red-bedroom.jpg', label: 'Red Bedroom', alt: 'Spacious bedroom with red curtains and patterned bedspread' },
  { id: '4', src: '/images/hallway-bedroom.jpg', label: 'Hallway View', alt: 'Entrance hallway view into bedroom with modern chair' },
  { id: '5', src: '/images/living-room.jpg', label: 'Living Room', alt: 'Comfortable living room with leather sofa and coffee table' },
  { id: '6', src: '/images/kitchen-wide.jpg', label: 'Kitchen', alt: 'Spacious kitchen with wooden cabinets island and bar stools' },
  { id: '7', src: '/images/kitchen-island.jpg', label: 'Kitchen Island', alt: 'Kitchen island close-up with bar stools and wooden cabinets' },
  { id: '8', src: '/images/kitchen-stove.jpg', label: 'Cooking Area', alt: 'Kitchen cooking area with stove fridge and countertops' },
  { id: '9', src: '/images/bathroom.jpg', label: 'Bathroom', alt: 'Bathroom with tiled walls shower and toilet' },
  { id: '10', src: '/images/balcony.jpg', label: 'Balcony', alt: 'Balcony with tropical greenery view and metal railing' },
  { id: '11', src: '/images/exterior.jpg', label: 'Exterior', alt: 'Beautiful tropical exterior with garden' },
]

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  const diff = end.getTime() - start.getTime()
  return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

export function calculateTotal(nights: number): number {
  return nights * NIGHTLY_RATE
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function generateId(): string {
  return `BK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export function generateReviewId(): string {
  return `RV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}
