export interface Memory {
  id: string
  eventId: string
  title: string
  description: string
  imageUrl: string
  date: string
}

export interface GuestMessage {
  id: string
  eventId: string
  guestName: string
  message: string
  date: string
}