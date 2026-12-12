import { useState } from 'react'
import { CalendarX, Info } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { BackLink } from '../components/BackLink'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { EventForm } from '../components/EventForm'
import { useMyEvent } from '../hooks/useMyEvent'
import { updateEvent } from '../services/myEvents.service'
import type { EventInput, ManagedEvent } from '../types/managedEvent'
import { eventToFormValues } from '../utils/eventFormMapping'
import { createNoticeState } from '../utils/eventNotice'
import { getEventStatus } from '../utils/eventStatus'

interface EditEventFormProps {
  event: ManagedEvent
}

function EditEventForm({ event }: EditEventFormProps) {
  const navigate = useNavigate()
  // Evaluated once, when the form first appears (see the explanation above).
  const [initialValues] = useState(() => eventToFormValues(event))
  const [allowPastDate] = useState(() => getEventStatus(event) !== 'upcoming')

  async function handleSubmit(input: EventInput) {
    await updateEvent(event.id, input)
    navigate('/dashboard/events', { replace: true, state: createNoticeState('Changes saved') })
  }

  return (
    <EventForm
      initialValues={initialValues}
      submitLabel="Save changes"
      allowPastDate={allowPastDate}
      onSubmit={handleSubmit}
      onCancel={() => navigate('/dashboard/events')}
    />
  )
}

export function EditEventPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const state = useMyEvent(id)

  function renderContent() {
    switch (state.status) {
      case 'loading':
        return (
          <div className="max-w-3xl space-y-6" role="status" aria-label="Loading event">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-48 rounded-2xl bg-champagne-light motion-safe:animate-pulse"
              />
            ))}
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
        return <EditEventForm key={state.event.id} event={state.event} />
    }
  }

  return (
    <section className="animate-page-in space-y-8">
      <header>
        <BackLink />
        <h1 className="mt-4 text-3xl font-bold text-ink">Edit event</h1>
        <p className="mt-1 text-muted-dark">Update the details, then save your changes.</p>
      </header>

      {renderContent()}
    </section>
  )
}
