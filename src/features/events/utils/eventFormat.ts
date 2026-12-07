import { toDateTime } from './eventStatus'

export function formatEventDate(date: string): string {
  const parsed = toDateTime(date, '00:00')
  if (!parsed) return date

  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(parsed)
}

export function formatTime(time: string): string {
  // Any valid date works here: only the time part is displayed.
  const parsed = toDateTime('2000-01-01', time)
  if (!parsed) return time

  return new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' }).format(parsed)
}

export function formatTimeRange(startTime: string, endTime: string): string {
  return `${formatTime(startTime)} – ${formatTime(endTime)}`
}