import type { EventCategory } from '../../../types/event'
import type { ScheduleItem } from './schedule'

/** Derived from date and time, never stored. See utils/eventStatus.ts */
export type EventStatus = 'upcoming' | 'ongoing' | 'completed'

/** An event created and managed by the current user. */
export interface ManagedEvent {
  id: string
  ownerId: string
  title: string
  description: string
  category: EventCategory
  /** Format: YYYY-MM-DD */
  date: string
  /** Format: HH:mm (24-hour) */
  startTime: string
  /** Format: HH:mm (24-hour) */
  endTime: string
  location: string
  /** A data URL or an image URL. Empty string means no cover image. */
  coverImage: string
  maxGuests: number
  /** The event's agenda. Missing on events created before the schedule feature existed. */
  schedule?: ScheduleItem[]
  /** ISO timestamps */
  createdAt: string
  updatedAt: string
}

/**
 * What the event form can set. The service adds id, ownerId and timestamps.
 * The schedule is managed separately, so saving the form never touches it.
 */
export type EventInput = Omit<
  ManagedEvent,
  'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'schedule'
>

/** Raw form state. Every value is a string because that is what inputs produce. */
export interface EventFormValues {
  title: string
  description: string
  category: EventCategory | ''
  date: string
  startTime: string
  endTime: string
  location: string
  coverImage: string
  maxGuests: string
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>