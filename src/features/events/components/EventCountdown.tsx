import { CalendarCheck, Hourglass } from 'lucide-react'
import type { ManagedEvent } from '../types/managedEvent'
import { getEventCountdown } from '../utils/eventCountdown'
import type { CountdownParts } from '../utils/eventCountdown'
import { formatEventDate, formatTime } from '../utils/eventFormat'
import { getEventEnd, getEventStart } from '../utils/eventStatus'

type EventSchedule = Pick<ManagedEvent, 'date' | 'startTime' | 'endTime'>

interface EventCountdownProps {
  event: EventSchedule
  now: Date
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function plural(value: number, unit: string): string {
  return `${value} ${unit}${value === 1 ? '' : 's'}`
}

/** A sentence for screen readers, e.g. "12 days, 3 hours, 7 minutes". */
function describeParts(parts: CountdownParts): string {
  const segments: string[] = []
  if (parts.days > 0) segments.push(plural(parts.days, 'day'))
  if (parts.hours > 0) segments.push(plural(parts.hours, 'hour'))
  if (parts.minutes > 0) segments.push(plural(parts.minutes, 'minute'))
  // In the last minute, seconds are the only useful unit.
  if (segments.length === 0) segments.push(plural(parts.seconds, 'second'))
  return segments.join(', ')
}

/** How much of the event has passed, from 0 to 1. Only used while it is ongoing. */
function getElapsedFraction(event: EventSchedule, now: Date): number {
  const start = getEventStart(event)
  const end = getEventEnd(event)
  if (!start || !end) return 0

  const total = end.getTime() - start.getTime()
  if (total <= 0) return 0

  return Math.min(1, Math.max(0, (now.getTime() - start.getTime()) / total))
}

function CountdownDigits({ parts }: { parts: CountdownParts }) {
  // Days, hours and minutes change rarely, so they get a small "value changed"
  // motion. Seconds change every tick, so they stay perfectly still and readable.
  const items = [
    { key: 'days', label: parts.days === 1 ? 'day' : 'days', value: String(parts.days), animate: true },
    { key: 'hours', label: parts.hours === 1 ? 'hour' : 'hours', value: pad(parts.hours), animate: true },
    {
      key: 'minutes',
      label: parts.minutes === 1 ? 'minute' : 'minutes',
      value: pad(parts.minutes),
      animate: true,
    },
    {
      key: 'seconds',
      label: parts.seconds === 1 ? 'second' : 'seconds',
      value: pad(parts.seconds),
      animate: false,
    },
  ]

  return (
    // Hidden from assistive tech: the sr-only sentence in the parent says it instead.
    <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4" aria-hidden="true">
      {items.map((item) => (
        <div
          key={item.key}
          className="rounded-xl bg-white/10 px-2 py-4 text-center ring-1 ring-inset ring-white/10 sm:px-4 sm:py-5"
        >
          {/* key={item.value} restarts the animation when the number changes. */}
          <span
            key={item.animate ? item.value : item.key}
            className={`block text-3xl font-semibold tabular-nums sm:text-5xl ${
              item.animate ? 'animate-value-change' : ''
            }`}
          >
            {item.value}
          </span>
          <span className="mt-1 block text-xs text-slate-300 sm:text-sm">{item.label}</span>
        </div>
      ))}
    </div>
  )
}

export function EventCountdown({ event, now }: EventCountdownProps) {
  const countdown = getEventCountdown(event, now)

  if (countdown.phase === 'completed') {
    return (
      // key={phase}: moving between upcoming, ongoing and completed fades the new panel in.
      <div
        key="completed"
        className="flex animate-fade-in items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-200">
          <CalendarCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-lg font-semibold text-slate-900">This event has ended</p>
          <p className="mt-1 text-sm text-slate-600">
            It finished on {formatEventDate(event.date)} at {formatTime(event.endTime)}.
          </p>
        </div>
      </div>
    )
  }

  const isOngoing = countdown.phase === 'ongoing'
  const label = isOngoing ? 'Ends in' : 'Starts in'
  const elapsed = isOngoing ? getElapsedFraction(event, now) : 0

  return (
    <div
      key={countdown.phase}
      role="timer"
      aria-live="off"
      className="animate-fade-in rounded-2xl bg-slate-900 p-6 text-white shadow-lg shadow-slate-900/10 sm:p-8"
    >
      {isOngoing ? (
        <p className="mb-1 flex items-center gap-2 text-sm font-medium text-emerald-300">
          <span
            className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse"
            aria-hidden="true"
          />
          Happening now
        </p>
      ) : null}

      <p className="flex items-center gap-2 text-sm font-medium text-slate-300" aria-hidden="true">
        {isOngoing ? null : <Hourglass className="h-4 w-4 text-slate-400" />}
        {label}
      </p>
      <p className="sr-only">
        {label} {describeParts(countdown.parts)}
      </p>

      <CountdownDigits parts={countdown.parts} />

      {isOngoing ? (
        // A quiet progress bar: decorative, since the sentence above already says the time left.
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div
            className="h-full rounded-full bg-emerald-400 transition-[width] duration-1000 ease-linear"
            style={{ width: `${(elapsed * 100).toFixed(1)}%` }}
          />
        </div>
      ) : null}
    </div>
  )
}
