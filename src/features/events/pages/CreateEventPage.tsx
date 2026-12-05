import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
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
    navigate('/my-events', { replace: true, state: createNoticeState('Event created') })
  }

  return (
    <section className="space-y-8">
      <header>
        <Link
          to="/my-events"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-600 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to my events
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Create event</h1>
        <p className="mt-1 text-slate-600">
          Add the details guests need: when it starts, where it is and how many can attend.
        </p>
      </header>

      <EventForm
        initialValues={EMPTY_FORM_VALUES}
        submitLabel="Create event"
        allowPastDate={false}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/my-events')}
      />
    </section>
  )
}
