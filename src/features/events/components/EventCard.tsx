import { CalendarDays, Clock, MapPin, Pencil, Trash2, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { EventStatus, ManagedEvent } from '../types/managedEvent'
import { CATEGORY_ICONS } from '../utils/categoryIcons'
import { CATEGORY_LABELS } from '../utils/eventCategories'
import { formatEventDate, formatTimeRange } from '../utils/eventFormat'
import { EventStatusBadge } from './EventStatusBadge'

interface EventCardProps {
  event: ManagedEvent
  status: EventStatus
  onDelete: (event: ManagedEvent) => void
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2'

const actionBase = `inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium transition-colors duration-150 ${focusRing}`

export function EventCard({ event, status, onDelete }: EventCardProps) {
  const CategoryIcon = CATEGORY_ICONS[event.category]

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 ease-out focus-within:border-slate-300 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/10 motion-safe:hover:-translate-y-1">
      <div className="relative aspect-video overflow-hidden bg-slate-100">
        {event.coverImage ? (
          // Decorative: the title next to it already names the event.
          <img
            src={event.coverImage}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <CategoryIcon
              className="h-10 w-10 transition-transform duration-500 ease-out motion-safe:group-hover:scale-110"
              aria-hidden="true"
            />
          </div>
        )}
        <div className="absolute left-3 top-3">
          <EventStatusBadge status={status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-medium text-slate-500">{CATEGORY_LABELS[event.category]}</p>
        <h3 className="mt-1 text-lg font-semibold text-slate-900">
          <Link
            to={`/my-events/${event.id}`}
            className={`rounded transition-colors duration-150 hover:underline ${focusRing}`}
          >
            {event.title}
          </Link>
        </h3>

        <ul className="mt-4 flex-1 space-y-2 text-sm text-slate-600">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{formatEventDate(event.date)}</span>
          </li>
          <li className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{formatTimeRange(event.startTime, event.endTime)}</span>
          </li>
          <li className="flex min-w-0 items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate">{event.location}</span>
          </li>
          <li className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>Up to {event.maxGuests.toLocaleString('en-US')} guests</span>
          </li>
        </ul>

        {/* The -ml-2 and -mr-2 keep the text aligned with the card content while the
            hover background of each action still has room to breathe. */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <Link
            to={`/my-events/${event.id}`}
            className={`${actionBase} -ml-2 text-slate-900 hover:bg-slate-100 active:bg-slate-200`}
          >
            View details
          </Link>

          <div className="-mr-2 flex items-center gap-1">
            <Link
              to={`/my-events/${event.id}/edit`}
              className={`${actionBase} text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => onDelete(event)}
              aria-label={`Delete ${event.title}`}
              className={`${actionBase} text-slate-600 hover:bg-red-50 hover:text-red-600 active:bg-red-100`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
