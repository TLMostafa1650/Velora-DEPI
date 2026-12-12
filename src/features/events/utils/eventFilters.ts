import type { EventCategory } from '../../../types/event'
import type { EventStatus, ManagedEvent } from '../types/managedEvent'
import { getEventStatus } from './eventStatus'

export type SortOrder = 'date-asc' | 'date-desc'

export interface EventFilterState {
  search: string
  category: EventCategory | 'all'
  status: EventStatus | 'all'
  sort: SortOrder
}

export interface EventStats {
  total: number
  upcoming: number
  ongoing: number
  completed: number
}

export const DEFAULT_FILTERS: EventFilterState = {
  search: '',
  category: 'all',
  status: 'all',
  sort: 'date-asc',
}

/** Sorting is not counted: it changes order, not which events are shown. */
export function hasActiveFilters(filters: EventFilterState): boolean {
  return (
    filters.search.trim() !== '' || filters.category !== 'all' || filters.status !== 'all'
  )
}

export function getEventStats(events: ManagedEvent[], now: Date): EventStats {
  const stats: EventStats = { total: events.length, upcoming: 0, ongoing: 0, completed: 0 }

  for (const event of events) {
    stats[getEventStatus(event, now)] += 1
  }

  return stats
}

export function filterAndSortEvents(
  events: ManagedEvent[],
  filters: EventFilterState,
  now: Date,
): ManagedEvent[] {
  const query = filters.search.trim().toLowerCase()
  const direction = filters.sort === 'date-asc' ? 1 : -1

  return events
    .filter((event) => {
      if (query && !event.title.toLowerCase().includes(query)) return false
      if (filters.category !== 'all' && event.category !== filters.category) return false
      if (filters.status !== 'all' && getEventStatus(event, now) !== filters.status) return false
      return true
    })
    .sort(
      // "YYYY-MM-DD" and "HH:mm" strings sort correctly as plain text.
      (a, b) => direction * (a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)),
    )
}