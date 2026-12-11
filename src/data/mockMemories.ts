import type { Memory, GuestMessage } from '../types/memory'

export const mockMemories: Memory[] = [
  {
    id: 'memory-1',
    eventId: 'event-1',
    title: 'Wedding Preparation',
    description: 'Getting everything ready for our special day.',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552',
    date: '2027-01-05',
  },
  {
    id: 'memory-2',
    eventId: 'event-1',
    title: 'Beautiful Moments',
    description: 'A beautiful moment to remember.',
    imageUrl: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc',
    date: '2027-01-10',
  },
]

export const mockGuestMessages: GuestMessage[] = [
  {
    id: 'message-1',
    eventId: 'event-1',
    guestName: 'Ahmed',
    message: 'Wishing you a lifetime of happiness!',
    date: '2027-01-10',
  },
  {
    id: 'message-2',
    eventId: 'event-1',
    guestName: 'Sara',
    message: 'Congratulations! Best wishes to you both.',
    date: '2027-01-10',
  },
]