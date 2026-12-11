import type { EventCategory } from './event'
import type { ProviderCategory } from './provider'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  userId: string
  providerId: string
  /** Provider details are copied so the booking history stays readable if a listing changes. */
  providerName: string
  providerCategory: ProviderCategory
  /** The planned event this booking belongs to, when the customer linked one. */
  eventId?: string
  eventTitle?: string
  eventType: EventCategory
  /** Event date. Format: YYYY-MM-DD */
  date: string
  /** Guests, or people to style for makeup. */
  guestCount: number
  packageId?: string
  packageName?: string
  contactName: string
  contactPhone: string
  notes?: string
  status: BookingStatus
  /** Estimated total in EGP, taken from the chosen package (or the provider's starting price). */
  totalPrice: number
  cancelledBy?: 'customer' | 'provider'
  /** ISO timestamps */
  createdAt: string
  updatedAt: string
}

/** What the customer submits. The service adds ids, status, price and timestamps. */
export interface BookingInput {
  providerId: string
  eventId?: string
  eventTitle?: string
  eventType: EventCategory
  date: string
  guestCount: number
  packageId?: string
  contactName: string
  contactPhone: string
  notes?: string
}

/** Pending requests can change everything except the provider. */
export type BookingUpdateInput = Omit<BookingInput, 'providerId'>
