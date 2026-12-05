import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarPlus, Info, Plus, SearchX } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { EmptyState } from '../components/EmptyState'
import { EventCard } from '../components/EventCard'
import { EventFilters } from '../components/EventFilters'
import { EventStats } from '../components/EventStats'
import { useMyEvents } from '../hooks/useMyEvents'
import { useNow } from '../hooks/useNow'
import { DEFAULT_FILTERS, filterAndSortEvents, getEventStats } from '../utils/eventFilters'
import type { EventFilterState } from '../utils/eventFilters'
import { getEventStatus } from '../utils/eventStatus'

export function MyEventsPage() {
  const navigate = useNavigate()
  const { events, isLoading, error, reload } = useMyEvents()
  const now = useNow(60_000)
  const [filters, setFilters] = useState<EventFilterState>(DEFAULT_FILTERS)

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
    navigate('/my-events/new')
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
              className="h-80 rounded-2xl bg-slate-100 motion-safe:animate-pulse"
            />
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

        <p className="text-sm text-slate-500" aria-live="polite">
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
            {visibleEvents.map((event) => (
              <li key={event.id}>
                <EventCard event={event} status={getEventStatus(event, now)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My events</h1>
          <p className="mt-1 text-slate-600">
            Create, edit and track the events you're organizing.
          </p>
        </div>
        {/* With no events, the empty state already has the button. */}
        {events.length > 0 ? createButton : null}
      </header>

      {renderContent()}
    </section>
  )
}