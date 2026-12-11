/** Parses `YYYY-MM-DD` as a local date (avoids the UTC shift of `new Date('2027-06-20')`). */
export function parseDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? (value.length === 10 ? parseDate(value) : new Date(value)) : value
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

export function daysUntil(value: string, from: Date = new Date()): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  return Math.round((parseDate(value).getTime() - start.getTime()) / 86_400_000)
}

/** Formats a Date as `YYYY-MM-DD` in the local time zone. */
export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now)
}

/** True for real calendar dates only: `2027-02-30` is rejected instead of rolling over. */
export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return toISODate(parseDate(value)) === value
}

/** `YYYY-MM-DD` strings compare correctly as plain text. */
export function isPastDate(value: string, now: Date = new Date()): boolean {
  return value < todayISO(now)
}

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}
