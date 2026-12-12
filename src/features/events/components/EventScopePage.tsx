import { CalendarPlus } from 'lucide-react'
import { Fragment } from 'react'
import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { Select } from '../../../components/forms/Select'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useMyEvents } from '../hooks/useMyEvents'
import type { ManagedEvent } from '../types/managedEvent'
import { CATEGORY_LABELS } from '../utils/eventCategories'
import { formatEventDate } from '../utils/eventFormat'
import { getEventStatus } from '../utils/eventStatus'

interface EventScopePageProps {
  title: string
  description: string
  children: (event: ManagedEvent) => ReactNode
}

/**
 * Wraps a planning tool (tasks, budget, guests, memories) that works on one event at a time.
 * It loads the user's events, lets them pick one (kept in `?eventId=`) and renders the tool for it.
 */
export function EventScopePage({ title, description, children }: EventScopePageProps) {
  const { events, isLoading, error, reload } = useMyEvents()
  const [params, setParams] = useSearchParams()

  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const requested = params.get('eventId')
  const selected =
    sorted.find((event) => event.id === requested) ??
    sorted.find((event) => getEventStatus(event) !== 'completed') ??
    sorted[0]

  return (
    <>
      <PageHeader title={title} description={description} />

      {isLoading && <LoadingState label="Loading your events…" />}

      {!isLoading && error && (
        <ErrorMessage
          title="We could not load your events"
          message={error}
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      )}

      {!isLoading && !error && sorted.length === 0 && (
        <Card>
          <EmptyState
            icon={CalendarPlus}
            title="Create an event first"
            description={`${title} works on one of your events. Plan your first event to get started.`}
            action={<Link to="/dashboard/events/new" className={buttonStyles()}>Create an event</Link>}
          />
        </Card>
      )}

      {!isLoading && !error && selected && (
        <div className="space-y-6">
          <Card padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{selected.title}</p>
              <p className="text-sm text-muted-dark">
                {CATEGORY_LABELS[selected.category]} · {formatEventDate(selected.date)} · {selected.location}
              </p>
            </div>
            {sorted.length > 1 && (
              <div className="sm:w-72">
                <label htmlFor="event-scope-select" className="sr-only">Choose an event</label>
                <Select
                  id="event-scope-select"
                  value={selected.id}
                  onChange={(event) => setParams({ eventId: event.target.value }, { replace: true })}
                >
                  {sorted.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.title} · {formatEventDate(event.date)}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </Card>
          <Fragment key={selected.id}>{children(selected)}</Fragment>
        </div>
      )}
    </>
  )
}
