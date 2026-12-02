export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  providerId: string
  eventId: string
  date: string
  status: BookingStatus
  totalPrice: number
}
