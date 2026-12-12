import { CalendarDays, CalendarX, CircleCheck, Clock, MapPin } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { APP_NAME } from '../../../lib/constants'
import { Logo } from '../../../components/ui/Logo'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { formatEventDate, formatTime, formatTimeRange } from '../../events/utils/eventFormat'
import { getInvitationEvent } from '../../events/services/myEvents.service'
import { getGuest, submitRsvp } from '../../guests/services/guests.service'
import { TemplateStage } from '../../templates/components/TemplateStage'
import { getTemplate } from '../../templates/registry'
import { getDesign } from '../../templates/services/invitationDesign.service'
import { addGuestMessage } from '../../memories/services/memories.service'
import type { RsvpStatus } from '../../../types/guest'

type Answer = Exclude<RsvpStatus, 'pending'>

/** Public page a guest opens from the invitation link. No account needed. */
export function InvitationPage() {
  const { eventId = '' } = useParams<{ eventId: string }>()
  const [params] = useSearchParams()
  const guestId = params.get('guest')

  const [event] = useState(() => getInvitationEvent(eventId))
  const [design] = useState(() => getDesign(eventId))
  const template = getTemplate(design?.templateId)
  const knownGuest = event && guestId ? getGuest(event.id, guestId) : undefined

  const [name, setName] = useState(knownGuest?.name ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [answer, setAnswer] = useState<Answer | null>(
    knownGuest && knownGuest.status !== 'pending' ? knownGuest.status : null,
  )
  const [isEditing, setIsEditing] = useState(false)

  if (!event) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-16 text-center">
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-champagne-light text-burgundy">
          <CalendarX className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="font-display text-3xl font-semibold text-ink">Invitation not found</h1>
        <p className="mt-3 max-w-md text-muted-dark">This event does not exist, was removed by the host, or the link is incorrect. Please check with the person who invited you.</p>
        <Link to="/" className="mt-6 text-sm font-semibold text-burgundy underline-offset-4 hover:underline">Go to {APP_NAME}</Link>
      </main>
    )
  }

  function respond(status: Answer, submitEvent?: FormEvent) {
    submitEvent?.preventDefault()
    if (!event) return
    if (!name.trim()) {
      setError('Please enter your name first.')
      return
    }
    try {
      submitRsvp(event.id, name, status, guestId)
      if (message.trim()) addGuestMessage(event.id, name, message)
      setError('')
      setAnswer(status)
      setIsEditing(false)
      setMessage('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not save your answer. Please try again.')
    }
  }

  const hasAnswered = answer !== null && !isEditing

  return (
    <main className="min-h-screen bg-ivory px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <article className="overflow-hidden rounded-3xl border border-champagne bg-white text-center shadow-soft">
          {template && design ? (
            <div className="bg-champagne-light px-4 py-10 sm:py-12">
              <h1 className="sr-only">{`You are invited to ${event.title}`}</h1>
              <TemplateStage template={template} data={design.data} scale={1.2} className="drop-shadow-xl" />
            </div>
          ) : null}

          <div className="px-6 py-10 sm:px-12">
            {!template && (
              <>
                {event.coverImage && <img src={event.coverImage} alt={`Cover for ${event.title}`} className="-mx-6 -mt-10 mb-8 h-64 w-[calc(100%+3rem)] max-w-none object-cover sm:-mx-12 sm:w-[calc(100%+6rem)]" />}
                <p className="text-sm font-medium uppercase tracking-[0.35em] text-muted-dark">You are invited</p>
                <div className="mx-auto my-5 h-px w-24 bg-gold" />
                <h1 className="break-words font-display text-4xl font-semibold text-ink sm:text-5xl">{event.title}</h1>
                <p className="mt-3 text-sm font-medium uppercase tracking-widest text-burgundy">{CATEGORY_LABELS[event.category]}</p>
                {event.description && <p className="mx-auto mt-5 max-w-xl whitespace-pre-line break-words text-muted-dark">{event.description}</p>}
              </>
            )}

            <dl className={`${template ? 'mb-8 mt-0' : 'my-8'} grid gap-6 border-y border-champagne py-8 sm:grid-cols-3`}>
              <div>
                <dt className="flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-dark"><CalendarDays className="h-4 w-4" aria-hidden="true" />Date</dt>
                <dd className="mt-2 font-medium text-ink">{formatEventDate(event.date)}</dd>
              </div>
              <div>
                <dt className="flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-dark"><Clock className="h-4 w-4" aria-hidden="true" />Time</dt>
                <dd className="mt-2 font-medium text-ink">{formatTimeRange(event.startTime, event.endTime)}</dd>
              </div>
              <div>
                <dt className="flex items-center justify-center gap-1.5 text-xs font-medium uppercase tracking-widest text-muted-dark"><MapPin className="h-4 w-4" aria-hidden="true" />Location</dt>
                <dd className="mt-2 break-words font-medium text-ink">{event.location}</dd>
              </div>
            </dl>

            {event.schedule && event.schedule.length > 0 && (
              <section aria-labelledby="invitation-schedule" className="mb-8 text-left">
                <h2 id="invitation-schedule" className="mb-3 text-center font-display text-2xl font-semibold text-ink">Schedule</h2>
                <ol className="mx-auto max-w-md space-y-2">
                  {[...event.schedule].sort((a, b) => a.startTime.localeCompare(b.startTime)).map((item) => (
                    <li key={item.id} className="flex gap-4 text-sm">
                      <span className="w-20 shrink-0 font-medium text-burgundy">{formatTime(item.startTime)}</span>
                      <span className="text-ink">{item.title}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {hasAnswered ? (
              <div role="status" className="mx-auto max-w-md rounded-2xl bg-forest-light p-6">
                <CircleCheck className="mx-auto h-8 w-8 text-forest" aria-hidden="true" />
                <h2 className="mt-2 font-display text-2xl font-semibold text-forest">
                  {answer === 'accepted' ? 'Thank you for confirming!' : 'Thank you for letting us know.'}
                </h2>
                <p className="mt-2 text-sm text-forest">
                  {answer === 'accepted' ? `We are happy you will be joining us${name ? `, ${name}` : ''}.` : `We are sorry you cannot make it${name ? `, ${name}` : ''}.`}
                </p>
                <button type="button" onClick={() => setIsEditing(true)} className="mt-4 text-sm font-semibold text-burgundy underline underline-offset-4">Change my response</button>
              </div>
            ) : (
              <form onSubmit={(e) => respond('accepted', e)} noValidate className="mx-auto max-w-md text-left">
                <h2 className="text-center font-display text-2xl font-semibold text-ink">Will you be joining us?</h2>
                <p className="mt-1 text-center text-sm text-muted-dark">Please enter your name and let us know.</p>

                <label htmlFor="rsvp-name" className="mb-1.5 mt-6 block text-sm font-medium text-ink">Your name</label>
                <input
                  id="rsvp-name"
                  value={name}
                  maxLength={80}
                  autoComplete="name"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'rsvp-error' : undefined}
                  onChange={(e) => { setName(e.target.value); if (e.target.value.trim()) setError('') }}
                  className="block w-full rounded-xl border border-champagne-dark bg-white px-3.5 py-2.5 text-ink focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/25 aria-[invalid=true]:border-red-700"
                />
                {error && <p id="rsvp-error" role="alert" className="mt-1.5 text-sm text-red-800">{error}</p>}

                <label htmlFor="rsvp-message" className="mb-1.5 mt-4 block text-sm font-medium text-ink">A message for the hosts <span className="font-normal text-muted-dark">(optional)</span></label>
                <textarea
                  id="rsvp-message"
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="block w-full resize-y rounded-xl border border-champagne-dark bg-white px-3.5 py-2.5 text-ink focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/25"
                />

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button type="submit" className="flex-1 rounded-full bg-burgundy px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-burgundy-dark">Yes, I’ll attend</button>
                  <button type="button" onClick={() => respond('declined')} className="flex-1 rounded-full border border-champagne-dark bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-burgundy hover:text-burgundy">Sorry, I can’t</button>
                </div>
              </form>
            )}
          </div>
        </article>

        <div className="mt-6 flex flex-col items-center gap-2 text-xs text-muted-dark">
          <Logo />
          <p>Invitation sent with {APP_NAME}</p>
        </div>
      </div>
    </main>
  )
}
