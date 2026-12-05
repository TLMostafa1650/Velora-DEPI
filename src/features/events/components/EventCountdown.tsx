import { CalendarCheck } from 'lucide-react'
import type { ManagedEvent } from '../types/managedEvent'
import { getEventCountdown } from '../utils/eventCountdown'
import type { CountdownParts } from '../utils/eventCountdown'
import { formatEventDate, formatTime } from '../utils/eventFormat'

interface EventCountdownProps {
  event: Pick<ManagedEvent, 'date' | 'startTime' | 'endTime'>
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

function CountdownDigits({ parts }: { parts: CountdownParts }) {
  const items = [
    { key: 'days', label: parts.days === 1 ? 'day' : 'days', value: String(parts.days) },
    { key: 'hours', label: parts.hours === 1 ? 'hour' : 'hours', value: pad(parts.hours) },
    {
      key: 'minutes',
      label: parts.minutes === 1 ? 'minute' : 'minutes',
      value: pad(parts.minutes),
    },
    {
      key: 'seconds',
      label: parts.seconds === 1 ? 'second' : 'seconds',
      value: pad(parts.seconds),
    },
  ]

  return (
    // Hidden from assistive tech: the sr-only sentence in the parent says it instead.
    <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-4" aria-hidden="true">
      {items.map((item) => (
        <div key={item.key} className="rounded-xl bg-white/10 px-2 py-4 text-center sm:px-4">
          <span className="block text-3xl font-semibold tabular-nums sm:text-5xl">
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
      <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-500">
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

  return (
    <div role="timer" aria-live="off" className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
      {isOngoing ? (
        <p className="flex items-center gap-2 text-sm font-medium text-emerald-300">
          <span
            className="h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse"
            aria-hidden="true"
          />
          Happening now
        </p>
      ) : null}

      <p
        className={`text-sm font-medium text-slate-300 ${isOngoing ? 'mt-1' : ''}`}
        aria-hidden="true"
      >
        {label}
      </p>
      <p className="sr-only">
        {label} {describeParts(countdown.parts)}
      </p>

      <CountdownDigits parts={countdown.parts} />
    </div>
  )
}