import { useNavigate } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { EventForm } from '../components/EventForm'
import { createEvent } from '../services/myEvents.service'
import type { EventInput } from '../types/managedEvent'
import { EMPTY_FORM_VALUES } from '../utils/eventFormMapping'
import { createNoticeState } from '../utils/eventNotice'

export function CreateEventPage() {
  const navigate = useNavigate()

  async function handleSubmit(input: EventInput) {
    await createEvent(input)
    // replace: true removes the form from history, so Back won't return to it.
    navigate('/dashboard/events', { replace: true, state: createNoticeState('Event created') })
  }

  return (
    <section className="animate-page-in space-y-8">
      <header>
        <BackLink />
        <h1 className="mt-4 text-3xl font-bold text-ink">Create event</h1>
        <p className="mt-1 text-muted-dark">
          Add the details guests need: when it starts, where it is and how many can attend.
        </p>
      </header>

      <EventForm
        initialValues={EMPTY_FORM_VALUES}
        submitLabel="Create event"
        allowPastDate={false}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/dashboard/events')}
      />
    </section>
  )
}
