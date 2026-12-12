
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { mockEvents } from '../../../data/events'
import {
  submitGuestResponse,
  type RSVPStatus,
} from '../../guests/data/guestStorage'

export function InvitationPage() {
  const { eventId } = useParams<{ eventId: string }>()
  const event = mockEvents.find((item) => item.id === eventId)

  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [response, setResponse] = useState<RSVPStatus | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)

  function handleSubmit(status: RSVPStatus) {
    if (!name.trim()) {
      setNameError('Please enter your name first.')
      return
    }

    if (!eventId) return

    setNameError('')
    submitGuestResponse(eventId, name, status)
    setResponse(status)
    setIsSubmitted(true)
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">
          Invitation Not Found
        </h1>
        <p className="mt-3 text-slate-500">
          This event does not exist or the invitation link is invalid.
        </p>
      </div>
    )
  }

  const formattedDate = new Date(
    `${event.date}T00:00:00`
  ).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const categoryName =
    event.category.charAt(0).toUpperCase() + event.category.slice(1)

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm sm:px-12">

          <p className="mb-4 text-sm font-medium uppercase tracking-[0.35em] text-slate-500">
            You Are Invited
          </p>

          <div className="mx-auto mb-6 h-px w-24 bg-slate-300" />

          {event.image && (
            <img
              src={event.image}
              alt={event.title}
              className="mb-8 h-64 w-full rounded-xl object-cover"
            />
          )}

          <h1 className="font-serif text-4xl font-bold text-slate-900 sm:text-6xl">
            {event.title}
          </h1>

          <p className="mt-4 text-sm font-medium uppercase tracking-widest text-slate-500">
            {categoryName}
          </p>

          <p className="mt-5 text-slate-500">
            {event.description}
          </p>

          <div className="my-10 space-y-6 border-y border-slate-200 py-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
                Event Date
              </p>
              <p className="mt-2 text-lg font-medium text-slate-900">
                {formattedDate}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
                Location
              </p>
              <p className="mt-2 text-lg font-medium text-slate-900">
                {event.location}
              </p>
            </div>
          </div>

          {!isSubmitted ? (
            <>
              <h3 className="text-xl font-semibold text-slate-900">
                Will you be joining us?
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Please enter your name and let us know.
              </p>

              <div className="mx-auto mt-6 max-w-md">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (e.target.value.trim()) {
                      setNameError('')
                    }
                  }}
                  placeholder="Enter your name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                />

                {nameError && (
                  <p className="mt-2 text-left text-sm text-red-600">
                    {nameError}
                  </p>
                )}

                <div className="mt-4 flex flex-col justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleSubmit('Confirmed')}
                    className="rounded-lg bg-slate-900 px-8 py-3 font-medium text-white transition hover:bg-slate-700"
                  >
                    Yes, I'll Attend
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSubmit('Declined')}
                    className="rounded-lg border border-slate-300 px-8 py-3 font-medium text-slate-900 transition hover:bg-slate-50"
                  >
                    Sorry, I Can't
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="mt-7 rounded-xl bg-slate-50 p-5">
              <h3 className="text-lg font-semibold text-slate-900">
                {response === 'Confirmed'
                  ? 'Thank you for confirming!'
                  : 'Thank you for letting us know.'}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {response === 'Confirmed'
                  ? `We are happy that you will be joining us, ${name}.`
                  : `We are sorry you cannot make it, ${name}.`}
              </p>

              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="mt-4 text-sm font-medium text-slate-900 underline"
              >
                Change my response
              </button>
            </div>
          )}

          <div className="mx-auto mt-10 h-px w-24 bg-slate-300" />

          <p className="mt-5 text-xs font-medium tracking-widest text-slate-500">
            MADE WITH LOVE
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-slate-500">
          Powered by Velora
        </p>
      </div>
    </div>
  )
}
