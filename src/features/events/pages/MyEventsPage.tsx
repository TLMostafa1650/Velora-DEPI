import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CalendarPlus, Info, Plus, SearchX } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { DeleteEventModal } from '../components/DeleteEventModal'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { EventCard } from '../components/EventCard'
import { EventFilters } from '../components/EventFilters'
import { EventStats } from '../components/EventStats'
import { Notice } from '../components/Notice'
import { useMyEvents } from '../hooks/useMyEvents'
import { useNow } from '../hooks/useNow'
import { deleteEvent } from '../services/myEvents.service'
import type { ManagedEvent } from '../types/managedEvent'
import { readNotice } from '../utils/eventNotice'
import type { EventNotice } from '../utils/eventNotice'
import { DEFAULT_FILTERS, filterAndSortEvents, getEventStats } from '../utils/eventFilters'
import type { EventFilterState } from '../utils/eventFilters'
import { getEventStatus } from '../utils/eventStatus'
import { staggerStyle } from '../utils/motion'

export function MyEventsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { events, isLoading, error, reload, removeEvent } = useMyEvents()
  const now = useNow(60_000)
  const [filters, setFilters] = useState<EventFilterState>(DEFAULT_FILTERS)

  // A message sent by the Create or Edit page. Read once, when the page first appears.
  const [notice, setNotice] = useState<EventNotice | null>(() => readNotice(location.state))

  const [pendingDelete, setPendingDelete] = useState<ManagedEvent | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  // A ref updates instantly, so a very fast double click cannot start two deletes.
  const deleteInFlight = useRef(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const shouldFocusHeading = useRef(false)

  // Clear the navigation state once it has been read, so refreshing the page
  // does not show "Event created" (or "Changes saved") a second time.
  useEffect(() => {
    if (readNotice(location.state)) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    }
  }, [location.state, location.pathname, location.search, navigate])

  // After a delete, the card that had focus no longer exists. Move focus to the
  // page heading so keyboard and screen-reader users keep their place.
  // No dependency array on purpose: it runs after every render but only acts
  // when the delete handler has raised the flag.
  useEffect(() => {
    if (shouldFocusHeading.current) {
      shouldFocusHeading.current = false
      headingRef.current?.focus()
    }
  })

  const stats = useMemo(() => getEventStats(events, now), [events, now])
  const visibleEvents = useMemo(
    () => filterAndSortEvents(events, filters, now),
    [events, filters, now],
  )

  function updateFilters(changes: Partial<EventFilterState>) {
    setFilters((current) => ({ ...current, ...changes }))
  }

  function clearFilters() {
    // Keep the chosen sort order: it is a view preference, not a filter.
    setFilters((current) => ({ ...DEFAULT_FILTERS, sort: current.sort }))
  }

  function goToCreate() {
    navigate('/dashboard/events/new')
  }

  function openDeleteModal(event: ManagedEvent) {
    setDeleteError(null)
    setPendingDelete(event)
  }

  function closeDeleteModal() {
    // The modal also ignores Esc, backdrop and button clicks while deleting.
    if (!isDeleting) setPendingDelete(null)
  }

  async function handleConfirmDelete() {
    if (!pendingDelete || deleteInFlight.current) return

    deleteInFlight.current = true
    setIsDeleting(true)
    setDeleteError(null)

    try {
      await deleteEvent(pendingDelete.id)
      // Only after the service succeeds do we update what the user sees.
      removeEvent(pendingDelete.id)
      setPendingDelete(null)
      setNotice({ variant: 'success', message: 'Event deleted' })
      shouldFocusHeading.current = true
    } catch (caught) {
      setDeleteError(
        caught instanceof Error
          ? caught.message
          : 'We could not delete this event. Please try again.',
      )
    } finally {
      deleteInFlight.current = false
      setIsDeleting(false)
    }
  }

  const createButton = (
    <Button onClick={goToCreate} className="inline-flex items-center gap-2">
      <Plus className="h-4 w-4" aria-hidden="true" />
      Create event
    </Button>
  )

  function renderContent() {
    if (isLoading) {
      return (
        <div
          className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-label="Loading your events"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="overflow-hidden rounded-2xl border border-champagne bg-white motion-safe:animate-pulse"
            >
              <div className="aspect-video bg-champagne-light" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-1/4 rounded bg-champagne-light" />
                <div className="h-5 w-3/4 rounded bg-champagne-light" />
                <div className="h-3 w-full rounded bg-champagne-light" />
                <div className="h-3 w-2/3 rounded bg-champagne-light" />
              </div>
            </div>
          ))}
        </div>
      )
    }

    if (error) {
      return (
        <EmptyState icon={Info} title="We couldn't load your events" description={error}>
          <Button variant="secondary" onClick={reload}>
            Try again
          </Button>
        </EmptyState>
      )
    }

    if (events.length === 0) {
      return (
        <EmptyState
          icon={CalendarPlus}
          title="You haven't created any events yet"
          description="Create your first event to set the date, location and guest limit, then track it from here."
        >
          {createButton}
        </EmptyState>
      )
    }

    return (
      <div className="space-y-6">
        <EventStats
          stats={stats}
          activeStatus={filters.status}
          onSelect={(status) => updateFilters({ status })}
        />

        <EventFilters filters={filters} onChange={updateFilters} onClear={clearFilters} />

        <p className="text-sm text-muted-dark" aria-live="polite">
          Showing {visibleEvents.length} of {events.length}{' '}
          {events.length === 1 ? 'event' : 'events'}
        </p>

        {visibleEvents.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No events match your filters"
            description="Try a different title, category or status."
          >
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {visibleEvents.map((event, index) => (
              <li key={event.id} className="animate-fade-up" style={staggerStyle(index)}>
                <EventCard
                  event={event}
                  status={getEventStatus(event, now)}
                  onDelete={openDeleteModal}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <section className="animate-page-in space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-3xl font-bold text-ink focus:outline-none"
          >
            My events
          </h1>
          <p className="mt-1 text-muted-dark">
            Create, edit and track the events you're organizing.
          </p>
        </div>
        {/* With no events, the empty state already has the button. */}
        {events.length > 0 ? createButton : null}
      </header>

      {notice ? (
        <Notice variant={notice.variant} onDismiss={() => setNotice(null)}>
          {notice.message}
        </Notice>
      ) : null}

      {renderContent()}

      {pendingDelete ? (
        <DeleteEventModal
          eventTitle={pendingDelete.title}
          isDeleting={isDeleting}
          error={deleteError}
          onConfirm={() => {
            void handleConfirmDelete()
          }}
          onCancel={closeDeleteModal}
        />
      ) : null}
    </section>
  )
}
