import type { EventInput, ManagedEvent } from '../types/managedEvent'
import { isEventCategory } from '../utils/eventCategories'

// Replace the localStorage calls with API requests when a backend is available.
// The exported function signatures should stay the same.

const STORAGE_KEY = 'velora:my-events'
// Placeholder until the auth feature provides a real current user.
const CURRENT_USER_ID = 'local-user'

function isManagedEvent(value: unknown): value is ManagedEvent {
  if (typeof value !== 'object' || value === null) return false
  const e = value as Record<string, unknown>

  return (
    typeof e['id'] === 'string' &&
    typeof e['ownerId'] === 'string' &&
    typeof e['title'] === 'string' &&
    typeof e['description'] === 'string' &&
    typeof e['category'] === 'string' &&
    isEventCategory(e['category']) &&
    typeof e['date'] === 'string' &&
    typeof e['startTime'] === 'string' &&
    typeof e['endTime'] === 'string' &&
    typeof e['location'] === 'string' &&
    typeof e['coverImage'] === 'string' &&
    typeof e['maxGuests'] === 'number' &&
    typeof e['createdAt'] === 'string' &&
    typeof e['updatedAt'] === 'string'
  )
}

function readAll(): ManagedEvent[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isManagedEvent) : []
  } catch {
    // Corrupted JSON or storage unavailable: start from an empty list.
    return []
  }
}

function writeAll(events: ManagedEvent[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
  } catch {
    throw new Error(
      'Could not save your events. Browser storage may be full. Try a smaller cover image.',
    )
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export async function getMyEvents(): Promise<ManagedEvent[]> {
  return readAll().filter((event) => event.ownerId === CURRENT_USER_ID)
}

export async function getMyEventById(id: string): Promise<ManagedEvent | undefined> {
  return readAll().find((event) => event.id === id && event.ownerId === CURRENT_USER_ID)
}

export async function createEvent(input: EventInput): Promise<ManagedEvent> {
  const timestamp = new Date().toISOString()
  const event: ManagedEvent = {
    ...input,
    id: createId(),
    ownerId: CURRENT_USER_ID,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  writeAll([...readAll(), event])
  return event
}

export async function updateEvent(id: string, input: EventInput): Promise<ManagedEvent> {
  const events = readAll()
  const existing = events.find((event) => event.id === id && event.ownerId === CURRENT_USER_ID)
  if (!existing) {
    throw new Error('This event no longer exists.')
  }

  const updated: ManagedEvent = { ...existing, ...input, updatedAt: new Date().toISOString() }
  writeAll(events.map((event) => (event.id === id ? updated : event)))
  return updated
}

export async function deleteEvent(id: string): Promise<void> {
  const events = readAll()
  writeAll(events.filter((event) => !(event.id === id && event.ownerId === CURRENT_USER_ID)))
}