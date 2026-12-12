export type RsvpStatus = 'pending' | 'accepted' | 'declined'

export interface Guest {
  id: string
  eventId: string
  name: string
  email: string
  phone: string
  status: RsvpStatus
  /** Who created the entry: the host, or the guest through the invitation link. */
  source: 'host' | 'rsvp'
  createdAt: string
  respondedAt?: string
}

export interface GuestInput {
  name: string
  email: string
  phone: string
  status: RsvpStatus
}
