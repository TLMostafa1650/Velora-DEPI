import type { ManagedEvent } from '../types/managedEvent'
import type { ScheduleItem, ScheduleItemState } from '../types/schedule'
import { toDateTime } from './eventStatus'

type EventWindow = Pick<ManagedEvent, 'date' | 'startTime' | 'endTime'>

export interface ScheduleEntry {
  item: ScheduleItem
  state: ScheduleItemState
  /** True when the item starts or ends outside the event's own start and end time. */
  outsideEventHours: boolean
}

/** Sorts by start time, then title. Items with the same start time are all kept. */
export function sortSchedule(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort(
    (a, b) => a.startTime.localeCompare(b.startTime) || a.title.localeCompare(b.title),
  )
}

/** When an item stops being "current". `sorted` must already be sorted. */
function getEffectiveEndTime(
  item: ScheduleItem,
  sorted: ScheduleItem[],
  event: EventWindow,
): string {
  if (item.endTime) return item.endTime

  // The first item that starts strictly later. Items sharing this item's start
  // time are skipped, so they stay active together.
  const next = sorted.find((candidate) => candidate.startTime > item.startTime)
  return next ? next.startTime : event.endTime
}

function getItemState(
  startTime: string,
  endTime: string,
  date: string,
  now: Date,
): ScheduleItemState {
  const start = toDateTime(date, startTime)
  const end = toDateTime(date, endTime)

  // Corrupted data should never crash the UI.
  if (!start || !end) return 'done'

  if (now < start) return 'upcoming'
  if (now < end) return 'current'
  return 'done'
}

export function isOutsideEventHours(item: ScheduleItem, event: EventWindow): boolean {
  if (item.startTime < event.startTime || item.startTime > event.endTime) return true
  return item.endTime !== '' && item.endTime > event.endTime
}

export function buildScheduleEntries(
  items: ScheduleItem[],
  event: EventWindow,
  now: Date,
): ScheduleEntry[] {
  const sorted = sortSchedule(items)

  return sorted.map((item) => ({
    item,
    state: getItemState(item.startTime, getEffectiveEndTime(item, sorted, event), event.date, now),
    outsideEventHours: isOutsideEventHours(item, event),
  }))
}