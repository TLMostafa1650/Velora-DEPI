import { CalendarCheck, CircleCheck, CircleX, Clock } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { isPastDate } from '../../../lib/date'
import type { Booking, BookingStatus } from '../../../types/booking'
import { isBookingOpen } from '../../../services/bookings.service'

/** `completed` is not stored: it is a confirmed booking whose event date has passed. */
export type DisplayStatus = BookingStatus | 'completed'

export function getDisplayStatus(booking: Pick<Booking, 'status' | 'date'>, now: Date = new Date()): DisplayStatus {
  return booking.status === 'confirmed' && isPastDate(booking.date, now) ? 'completed' : booking.status
}

export const STATUS_META: Record<DisplayStatus, { label: string; icon: LucideIcon; className: string }> = {
  pending: { label: 'Pending', icon: Clock, className: 'border-gold bg-gold-light/60 text-forest-dark' },
  confirmed: { label: 'Confirmed', icon: CircleCheck, className: 'border-forest/20 bg-forest-light text-forest' },
  completed: { label: 'Completed', icon: CalendarCheck, className: 'border-champagne-dark bg-champagne-light text-muted-dark' },
  cancelled: { label: 'Cancelled', icon: CircleX, className: 'border-red-200 bg-red-50 text-red-900' },
}

export const canCancel = (booking: Pick<Booking, 'status' | 'date'>) => isBookingOpen(booking)

export const canEdit = (booking: Pick<Booking, 'status' | 'date'>) => booking.status === 'pending' && isBookingOpen(booking)

/** Open bookings first (soonest event first), then everything else (most recent first). */
export function sortBookings(bookings: Booking[]): Booking[] {
  return [...bookings].sort((a, b) => {
    const aOpen = isBookingOpen(a)
    const bOpen = isBookingOpen(b)
    if (aOpen !== bOpen) return aOpen ? -1 : 1
    return aOpen ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)
  })
}
