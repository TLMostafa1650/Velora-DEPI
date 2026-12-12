import type { EventStatus, ManagedEvent } from '../types/managedEvent'

type EventSchedule = Pick<ManagedEvent, 'date' | 'startTime' | 'endTime'>

export const STATUS_LABELS: Record<EventStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
}

/** Formats a Date as YYYY-MM-DD in the user's local time zone (for date inputs). */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Combines "YYYY-MM-DD" and "HH:mm" into a local Date, or null if invalid. */
export function toDateTime(date: string, time: string): Date | null {
  if (!date || !time) return null
  const result = new Date(`${date}T${time}`)
  if (Number.isNaN(result.getTime())) return null
  // Reject dates that silently roll over, such as 2027-02-30.
  if (toDateInputValue(result) !== date) return null
  return result
}

export function getEventStart(event: EventSchedule): Date | null {
  return toDateTime(event.date, event.startTime)
}

export function getEventEnd(event: EventSchedule): Date | null {
  return toDateTime(event.date, event.endTime)
}

export function getEventStatus(event: EventSchedule, now: Date = new Date()): EventStatus {
  const start = getEventStart(event)
  const end = getEventEnd(event)

  // Corrupted data should never crash the UI.
  if (!start || !end) return 'completed'

  if (now < start) return 'upcoming'
  if (now < end) return 'ongoing'
  return 'completed'
}