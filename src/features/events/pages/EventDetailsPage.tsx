import { CalendarDays, Clock, MapPin, Pencil, Trash2, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { CalendarX, Info } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { BackLink } from '../components/BackLink'
import { DeleteEventModal } from '../components/DeleteEventModal'
import { EmptyState } from '../components/EmptyState'
import { EventCountdown } from '../components/EventCountdown'
import { EventStatusBadge } from '../components/EventStatusBadge'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useMyEvent } from '../hooks/useMyEvent'
import { useNow } from '../hooks/useNow'
import type { ManagedEvent } from '../types/managedEvent'
import { CATEGORY_ICONS } from '../utils/categoryIcons'
import { CATEGORY_LABELS } from '../utils/eventCategories'
import { formatEventDate, formatTimeRange } from '../utils/eventFormat'
import { createNoticeState } from '../utils/eventNotice'
import { getEventStatus } from '../utils/eventStatus'
import { ScheduleTimeline } from '../components/ScheduleTimeline'

interface DetailRowProps {
  icon: LucideIcon
  label: string
  children: ReactNode
}

function DetailRow({ icon: Icon, label, children }: DetailRowProps) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
      <div className="min-w-0">
        <dt className="text-sm text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words font-medium text-slate-900">{children}</dd>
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
        navigate('/my-events', { replace: true, state: createNoticeState('Event deleted') }),
    })

  return (
    <div className="space-y-8">
      <div className="aspect-video overflow-hidden rounded-2xl bg-slate-100 sm:aspect-[21/9]">
        {event.coverImage ? (
          <img
            src={event.coverImage}
            alt={`Cover image for ${event.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400">
            <CategoryIcon className="h-14 w-14" aria-hidden="true" />
          </div>
        )}
      </div>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-medium text-slate-500">{CATEGORY_LABELS[event.category]}</p>
            <EventStatusBadge status={status} />
          </div>
          <h1 className="mt-2 break-words text-3xl font-bold text-slate-900">{event.title}</h1>
        </div>

        <div className="flex shrink-0 gap-3">
          <Button
            variant="secondary"
            onClick={() => navigate(`/my-events/${event.id}/edit`)}
            className="inline-flex items-center gap-2"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit event
          </Button>
          <Button variant="ghost" onClick={openConfirm} className="inline-flex items-center gap-2">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete event
          </Button>
        </div>
      </header>

      <EventCountdown event={event} now={now} />

      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="event-about"
          className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2"
        >
          <h2 id="event-about" className="text-lg font-semibold text-slate-900">
            About this event
          </h2>
          <p className="mt-3 max-w-prose whitespace-pre-line break-words text-slate-600">
            {event.description}
          </p>
        </section>

        <section
          aria-labelledby="event-details"
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 id="event-details" className="text-lg font-semibold text-slate-900">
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
      <ScheduleTimeline event={event} now={now} />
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
          <div className="space-y-6" role="status" aria-label="Loading event">
            <div className="aspect-video animate-none rounded-2xl bg-slate-100 motion-safe:animate-pulse sm:aspect-[21/9]" />
            <div className="h-10 w-2/3 rounded-lg bg-slate-100 motion-safe:animate-pulse" />
            <div className="h-40 rounded-2xl bg-slate-100 motion-safe:animate-pulse" />
          </div>
        )

      case 'not-found':
        return (
          <EmptyState
            icon={CalendarX}
            title="We couldn't find this event"
            description="It may have been deleted, or the link is incorrect."
          >
            <Button variant="secondary" onClick={() => navigate('/my-events')}>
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
            <Button variant="secondary" onClick={() => navigate('/my-events')}>
              Back to my events
            </Button>
          </EmptyState>
        )

      case 'ready':
        return <EventDetails key={state.event.id} event={state.event} />
    }
  }

  return (
    <section className="space-y-8">
      <BackLink />
      {renderContent()}
    </section>
  )
}