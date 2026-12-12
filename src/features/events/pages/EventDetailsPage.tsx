import {
  CalendarDays,
  CalendarX,
  Clock,
  Info,
  MapPin,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { BackLink } from '../components/BackLink'
import { DeleteEventModal } from '../components/DeleteEventModal'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { EventCountdown } from '../components/EventCountdown'
import { EventToolsCard } from '../components/EventToolsCard'
import { EventStatusBadge } from '../components/EventStatusBadge'
import { ScheduleTimeline } from '../components/ScheduleTimeline'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useMyEvent } from '../hooks/useMyEvent'
import { useNow } from '../hooks/useNow'
import type { ManagedEvent } from '../types/managedEvent'
import { CATEGORY_ICONS } from '../utils/categoryIcons'
import { CATEGORY_LABELS } from '../utils/eventCategories'
import { formatEventDate, formatTimeRange } from '../utils/eventFormat'
import { createNoticeState } from '../utils/eventNotice'
import { getEventStatus } from '../utils/eventStatus'
import { staggerStyle } from '../utils/motion'

interface DetailRowProps {
  icon: LucideIcon
  label: string
  children: ReactNode
}

function DetailRow({ icon: Icon, label, children }: DetailRowProps) {
  return (
    <div className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-champagne-light text-muted-dark">
        <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-sm text-muted-dark">{label}</dt>
        <dd className="mt-0.5 break-words font-medium text-ink">{children}</dd>
      </div>
    </div>
  )
}

interface EventDetailsProps {
  event: ManagedEvent
}

function EventDetails({ event }: EventDetailsProps) {
  const navigate = useNavigate()
  // One clock for the whole page, so the badge and the countdown flip together.
  const now = useNow(1000)
  const status = getEventStatus(event, now)
  const CategoryIcon = CATEGORY_ICONS[event.category]

  const { isConfirmOpen, isDeleting, deleteError, openConfirm, closeConfirm, confirmDelete } =
    useDeleteEvent({
      eventId: event.id,
      onDeleted: () =>
        navigate('/dashboard/events', { replace: true, state: createNoticeState('Event deleted') }),
    })

  return (
    <div className="space-y-8">
      <div
        className="animate-fade-up aspect-video overflow-hidden rounded-2xl bg-champagne-light shadow-sm ring-1 ring-champagne sm:aspect-[21/9]"
        style={staggerStyle(0)}
      >
        {event.coverImage ? (
          <img
            src={event.coverImage}
            alt={`Cover image for ${event.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-muted shadow-sm ring-8 ring-champagne-light">
              <CategoryIcon className="h-9 w-9" aria-hidden="true" />
            </span>
          </div>
        )}
      </div>

      <header
        className="animate-fade-up flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
        style={staggerStyle(1)}
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-muted-dark">{CATEGORY_LABELS[event.category]}</p>
            <EventStatusBadge status={status} />
          </div>
          <h1 className="mt-2 break-words text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {event.title}
          </h1>
        </div>

        <div className="flex shrink-0 gap-3">
          <Button variant="secondary" onClick={() => navigate(`/dashboard/events/${event.id}/edit`)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit event
          </Button>
          <Button variant="ghost" onClick={openConfirm}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete event
          </Button>
        </div>
      </header>

      <div className="animate-fade-up" style={staggerStyle(2)}>
        <EventCountdown event={event} now={now} />
      </div>

      <div className="animate-fade-up grid gap-6 lg:grid-cols-3" style={staggerStyle(3)}>
        <section
          aria-labelledby="event-about"
          className="rounded-2xl border border-champagne bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h2 id="event-about" className="text-lg font-semibold text-ink">
            About this event
          </h2>
          <p className="mt-3 max-w-prose whitespace-pre-line break-words text-muted-dark">
            {event.description}
          </p>
        </section>

        <section
          aria-labelledby="event-details"
          className="rounded-2xl border border-champagne bg-white p-6 shadow-sm"
        >
          <h2 id="event-details" className="text-lg font-semibold text-ink">
            Details
          </h2>
          <dl className="mt-4 space-y-4">
            <DetailRow icon={CalendarDays} label="Date">
              {formatEventDate(event.date)}
            </DetailRow>
            <DetailRow icon={Clock} label="Time">
              {formatTimeRange(event.startTime, event.endTime)}
            </DetailRow>
            <DetailRow icon={MapPin} label="Location">
              {event.location}
            </DetailRow>
            <DetailRow icon={Users} label="Maximum guests">
              {event.maxGuests.toLocaleString('en-US')}
            </DetailRow>
          </dl>
        </section>
      </div>

      <div className="animate-fade-up" style={staggerStyle(4)}>
        <EventToolsCard eventId={event.id} />
      </div>

      <div className="animate-fade-up" style={staggerStyle(4)}>
        <ScheduleTimeline event={event} now={now} />
      </div>

      {isConfirmOpen ? (
        <DeleteEventModal
          eventTitle={event.title}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={() => {
            void confirmDelete()
          }}
          onCancel={closeConfirm}
        />
      ) : null}
    </div>
  )
}

export function EventDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const state = useMyEvent(id)

  function renderContent() {
    switch (state.status) {
      case 'loading':
        return (
          <div className="space-y-6 motion-safe:animate-pulse" role="status" aria-label="Loading event">
            <div className="aspect-video rounded-2xl bg-champagne-light sm:aspect-[21/9]" />
            <div className="h-10 w-2/3 rounded-lg bg-champagne-light" />
            <div className="h-40 rounded-2xl bg-champagne-light" />
          </div>
        )

      case 'not-found':
        return (
          <EmptyState
            icon={CalendarX}
            title="We couldn't find this event"
            description="It may have been deleted, or the link is incorrect."
          >
            <Button variant="secondary" onClick={() => navigate('/dashboard/events')}>
              Back to my events
            </Button>
          </EmptyState>
        )

      case 'error':
        return (
          <EmptyState
            icon={Info}
            title="We couldn't load this event"
            description="Something went wrong while reading your saved events."
          >
            <Button variant="secondary" onClick={() => navigate('/dashboard/events')}>
              Back to my events
            </Button>
          </EmptyState>
        )

      case 'ready':
        return <EventDetails key={state.event.id} event={state.event} />
    }
  }

  return (
    <section className="animate-page-in space-y-8">
      <BackLink />
      {renderContent()}
    </section>
  )
}
