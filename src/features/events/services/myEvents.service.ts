import type { EventInput, ManagedEvent } from '../types/managedEvent'
import type { ScheduleItem, ScheduleItemInput } from '../types/schedule'
import { deleteBudgetForEvent } from '../../budget/services/budget.service'
import { deleteGuestsForEvent } from '../../guests/services/guests.service'
import { deleteMemoriesForEvent } from '../../memories/services/memories.service'
import { deleteTasksForEvent } from '../../planner/services/tasks.service'
import { deleteDesign } from '../../templates/services/invitationDesign.service'
import { isEventCategory } from '../utils/eventCategories'
import { MAX_SCHEDULE_ITEMS } from '../utils/validateScheduleItem'

// Replace the localStorage calls with API requests when a backend is available.
// The exported function signatures should stay the same.

const STORAGE_KEY = 'velora:my-events'
// Events written before accounts existed belong to this placeholder owner.
const LEGACY_OWNER_ID = 'local-user'
const SESSION_KEY = 'velora.mock.session'

/** Id of the signed-in user, read from the auth mock's session. Falls back to the legacy owner. */
function currentUserId(): string {
  try {
    for (const storage of [window.sessionStorage, window.localStorage]) {
      const raw = storage.getItem(SESSION_KEY)
      if (!raw) continue
      const parsed: unknown = JSON.parse(raw)
      if (typeof parsed === 'object' && parsed !== null) {
        const { userId, expiresAt } = parsed as Record<string, unknown>
        if (typeof userId === 'string' && (typeof expiresAt !== 'number' || expiresAt > Date.now())) return userId
      }
    }
  } catch {
    /* storage unavailable */
  }
  return LEGACY_OWNER_ID
}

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

function isScheduleItem(value: unknown): value is ScheduleItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>

  return (
    typeof item['id'] === 'string' &&
    typeof item['startTime'] === 'string' &&
    typeof item['endTime'] === 'string' &&
    typeof item['title'] === 'string' &&
    typeof item['description'] === 'string'
  )
}

/**
 * The schedule is optional, so a damaged one must never hide the whole event.
 * Invalid items are dropped, and a schedule that is not a list becomes empty.
 */
function withSafeSchedule(event: ManagedEvent): ManagedEvent {
  const rawSchedule: unknown = event.schedule
  if (rawSchedule === undefined) return event
  if (!Array.isArray(rawSchedule)) return { ...event, schedule: [] }

  const validItems = rawSchedule.filter(isScheduleItem)
  return validItems.length === rawSchedule.length ? event : { ...event, schedule: validItems }
}

function readAll(): ManagedEvent[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isManagedEvent).map(withSafeSchedule) : []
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

/** The first signed-in user adopts events saved before accounts existed, so nothing is lost. */
function claimLegacyEvents(): void {
  const userId = currentUserId()
  if (userId === LEGACY_OWNER_ID) return
  const events = readAll()
  if (!events.some((event) => event.ownerId === LEGACY_OWNER_ID)) return
  try {
    writeAll(events.map((event) => (event.ownerId === LEGACY_OWNER_ID ? { ...event, ownerId: userId } : event)))
  } catch {
    /* keep the old data; it will be retried next time */
  }
}

export async function getMyEvents(): Promise<ManagedEvent[]> {
  claimLegacyEvents()
  return readAll().filter((event) => event.ownerId === currentUserId())
}

/**
 * Public lookup for the invitation page: a guest who opens the link is not the owner.
 * Only the fields that belong on an invitation are returned.
 */
export type InvitationEvent = Pick<
  ManagedEvent,
  'id' | 'title' | 'description' | 'category' | 'date' | 'startTime' | 'endTime' | 'location' | 'coverImage' | 'schedule'
>

export function getInvitationEvent(id: string): InvitationEvent | undefined {
  const event = readAll().find((item) => item.id === id)
  if (!event) return undefined
  const { title, description, category, date, startTime, endTime, location, coverImage, schedule } = event
  return { id: event.id, title, description, category, date, startTime, endTime, location, coverImage, schedule }
}

export async function getMyEventById(id: string): Promise<ManagedEvent | undefined> {
  claimLegacyEvents()
  return readAll().find((event) => event.id === id && event.ownerId === currentUserId())
}

export async function createEvent(input: EventInput): Promise<ManagedEvent> {
  const timestamp = new Date().toISOString()
  const event: ManagedEvent = {
    ...input,
    id: createId(),
    ownerId: currentUserId(),
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  writeAll([...readAll(), event])
  return event
}

export async function updateEvent(id: string, input: EventInput): Promise<ManagedEvent> {
  const events = readAll()
  const existing = events.find((event) => event.id === id && event.ownerId === currentUserId())
  if (!existing) {
    throw new Error('This event no longer exists.')
  }

  // The form input has no schedule, so the existing schedule is kept by the spread.
  const updated: ManagedEvent = { ...existing, ...input, updatedAt: new Date().toISOString() }
  writeAll(events.map((event) => (event.id === id ? updated : event)))
  return updated
}

export async function deleteEvent(id: string): Promise<void> {
  const events = readAll()
  const owned = events.some((event) => event.id === id && event.ownerId === currentUserId())
  writeAll(events.filter((event) => !(event.id === id && event.ownerId === currentUserId())))
  if (owned) {
    // Remove everything that belonged to the event so no orphaned data is left behind.
    deleteGuestsForEvent(id)
    deleteTasksForEvent(id)
    deleteBudgetForEvent(id)
    deleteMemoriesForEvent(id)
    deleteDesign(id)
  }
}

/** Reads the events, applies one change to one of them, and saves everything. */
function changeEvent(eventId: string, change: (event: ManagedEvent) => ManagedEvent): ManagedEvent {
  const events = readAll()
  const existing = events.find((event) => event.id === eventId && event.ownerId === currentUserId())
  if (!existing) {
    throw new Error('This event no longer exists.')
  }

  const changed: ManagedEvent = { ...change(existing), updatedAt: new Date().toISOString() }
  writeAll(events.map((event) => (event.id === eventId ? changed : event)))
  return changed
}

export async function addScheduleItem(
  eventId: string,
  input: ScheduleItemInput,
): Promise<ManagedEvent> {
  return changeEvent(eventId, (event) => {
    const schedule = event.schedule ?? []
    if (schedule.length >= MAX_SCHEDULE_ITEMS) {
      throw new Error(`A schedule can have up to ${MAX_SCHEDULE_ITEMS} items.`)
    }
    return { ...event, schedule: [...schedule, { ...input, id: createId() }] }
  })
}

export async function updateScheduleItem(
  eventId: string,
  itemId: string,
  input: ScheduleItemInput,
): Promise<ManagedEvent> {
  return changeEvent(eventId, (event) => {
    const schedule = event.schedule ?? []
    if (!schedule.some((item) => item.id === itemId)) {
      throw new Error('This schedule item no longer exists.')
    }
    return {
      ...event,
      schedule: schedule.map((item) => (item.id === itemId ? { ...input, id: itemId } : item)),
    }
  })
}

export async function deleteScheduleItem(eventId: string, itemId: string): Promise<ManagedEvent> {
  return changeEvent(eventId, (event) => {
    const schedule = event.schedule ?? []
    if (!schedule.some((item) => item.id === itemId)) {
      throw new Error('This schedule item no longer exists.')
    }
    return { ...event, schedule: schedule.filter((item) => item.id !== itemId) }
  })
}