import { CalendarHeart, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { daysUntil, formatDate, parseDate } from '../../../lib/date'
import type { PlannedEvent } from '../../../types/planner'

function countdown(days: number) {
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

export function UpcomingEvents({ events }: { events: PlannedEvent[] }) {
  return (
    <Card as="section" aria-labelledby="upcoming-heading">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="upcoming-heading" className="font-display text-2xl font-semibold text-ink">Coming up</h2>
        {events.length > 0 && (
          <Link to="/dashboard/events" className="text-sm font-semibold text-burgundy underline-offset-4 hover:underline">
            View all events
          </Link>
        )}
      </div>

      {events.length === 0 ? (
        <EmptyState
          icon={CalendarHeart}
          title="No upcoming events yet"
          description="When you plan an event, the next ones will appear here with a countdown."
          action={<Link to="/dashboard/events" className={buttonStyles()}>Start planning</Link>}
        />
      ) : (
        <ul className="divide-y divide-champagne">
          {events.map((event) => {
            const date = parseDate(event.eventDate)
            return (
              <li key={event.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-forest text-ivory" aria-hidden="true">
                  <span className="text-xs">{new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date)}</span>
                  <span className="font-display text-2xl font-semibold leading-none">{date.getDate()}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold text-ink"><Link to={`/dashboard/events/${event.id}`} className="hover:text-burgundy hover:underline">{event.title}</Link></h3>
                  <p className="mt-1 text-sm text-muted-dark">
                    <span className="sr-only">Date: </span>{formatDate(event.eventDate)}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-dark">
                    <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{event.location}</span>
                    <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" aria-hidden="true" />{event.guestCount} guests</span>
                  </p>
                </div>
                <p className="hidden shrink-0 rounded-full bg-champagne-light px-3 py-1 text-sm font-medium text-forest sm:block">
                  {countdown(daysUntil(event.eventDate))}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
