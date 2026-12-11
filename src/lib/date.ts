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
