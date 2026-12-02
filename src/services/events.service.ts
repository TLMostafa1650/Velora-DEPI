import { mockEvents } from '../data/events'
import type { Event } from '../types/event'

// Replace mock data with API requests when a backend is available.
export async function getEvents(): Promise<Event[]> {
  return mockEvents
}

export async function getEventById(id: string): Promise<Event | undefined> {
  return mockEvents.find((event) => event.id === id)
}
