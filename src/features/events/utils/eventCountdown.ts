import type { ManagedEvent } from '../types/managedEvent'
import { getEventEnd, getEventStart, getEventStatus } from './eventStatus'

type EventSchedule = Pick<ManagedEvent, 'date' | 'startTime' | 'endTime'>

export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
}

/**
 * What the countdown panel should show.
 * - upcoming: counting down to the start time
 * - ongoing: counting down to the end time
 * - completed: nothing to count
 */
export type EventCountdown =
  | { phase: 'upcoming'; parts: CountdownParts }
  | { phase: 'ongoing'; parts: CountdownParts }
  | { phase: 'completed' }

const MS_PER_SECOND = 1000
const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE
const SECONDS_PER_DAY = 24 * SECONDS_PER_HOUR

/**
 * Splits the time left until `target` into days, hours, minutes and seconds.
 * Always computed from the two timestamps (never by decrementing), and never negative.
 */
export function getCountdownParts(target: Date, now: Date): CountdownParts {
  const remainingMs = Math.max(0, target.getTime() - now.getTime())
  // ceil: with 0.4 s left we show "1 second", so zero appears only when time is up.
  let remaining = Math.ceil(remainingMs / MS_PER_SECOND)

  const days = Math.floor(remaining / SECONDS_PER_DAY)
  remaining -= days * SECONDS_PER_DAY

  const hours = Math.floor(remaining / SECONDS_PER_HOUR)
  remaining -= hours * SECONDS_PER_HOUR

  const minutes = Math.floor(remaining / SECONDS_PER_MINUTE)
  const seconds = remaining - minutes * SECONDS_PER_MINUTE

  return { days, hours, minutes, seconds }
}

export function getEventCountdown(event: EventSchedule, now: Date): EventCountdown {
  const status = getEventStatus(event, now)

  if (status === 'upcoming') {
    const start = getEventStart(event)
    // Unparseable data should never crash the page.
    if (!start) return { phase: 'completed' }
    return { phase: 'upcoming', parts: getCountdownParts(start, now) }
  }

  if (status === 'ongoing') {
    const end = getEventEnd(event)
    if (!end) return { phase: 'completed' }
    return { phase: 'ongoing', parts: getCountdownParts(end, now) }
  }

  return { phase: 'completed' }
}