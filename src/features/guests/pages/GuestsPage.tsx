
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SectionHeading } from '../../../components/ui/SectionHeading'
import { mockEvents } from '../../../data/events'
import {
  getResponsesByEventId,
  type GuestResponse,
} from '../data/guestStorage'

export function GuestsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const initialEventId = searchParams.get('eventId') ?? ''

  const [selectedEventId, setSelectedEventId] = useState(initialEventId)
  const [responses, setResponses] = useState<GuestResponse[]>(() =>
    initialEventId ? getResponsesByEventId(initialEventId) : []
  )
  const [filter, setFilter] = useState<'All' | 'Confirmed' | 'Declined'>('All')
  const [copied, setCopied] = useState(false)

  const selectedEvent = mockEvents.find(
    (event) => event.id === selectedEventId
  )

  const confirmed = responses.filter(
    (response) => response.status === 'Confirmed'
  ).length

  const declined = responses.filter(
    (response) => response.status === 'Declined'
  ).length

  const filteredResponses = responses.filter((response) => {
    if (filter === 'All') return true
    return response.status === filter
  })

  function handleSelectEvent(eventId: string) {
    setSelectedEventId(eventId)
    setSearchParams(eventId ? { eventId } : {})
    setResponses(eventId ? getResponsesByEventId(eventId) : [])
    setFilter('All')
    setCopied(false)
  }

  async function handleCopyLink() {
    if (!selectedEventId) return

    const invitationLink =
      `${window.location.origin}/invitation/${selectedEventId}`

    try {
      await navigator.clipboard.writeText(invitationLink)
      setCopied(true)
    } catch {
      window.prompt('Copy your invitation link:', invitationLink)
    }
  }

  function formatCategory(category: string) {
    return category
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        title="Guest Management"
        description="Share your event invitation and track your guests' responses."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="mb-2 text-lg font-semibold text-slate-900">
          Select Your Event
        </h3>

        <p className="mb-4 text-sm text-slate-500">
          Choose an event to view its responses and get its invitation link.
        </p>

        <select
          value={selectedEventId}
          onChange={(event) => handleSelectEvent(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-slate-500"
        >
          <option value="">Choose an event</option>

          {mockEvents.map((event) => (
            <option key={event.id} value={event.id}>
              {formatCategory(event.category)} - {event.title}
            </option>
          ))}
        </select>

        {selectedEvent && (
          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">
              {selectedEvent.title}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {formatCategory(selectedEvent.category)}
            </p>

            <p className="mt-3 break-all text-sm text-slate-600">
              Invitation link:
              {' '}
              {window.location.origin}/invitation/{selectedEventId}
            </p>

            <button
              type="button"
              onClick={handleCopyLink}
              className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              {copied ? 'Link Copied!' : 'Copy Invitation Link'}
            </button>
          </div>
        )}
      </div>

      {selectedEventId && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Total Responses</p>
              <h3 className="mt-2 text-2xl font-bold">{responses.length}</h3>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Attending</p>
              <h3 className="mt-2 text-2xl font-bold text-green-600">
                {confirmed}
              </h3>
            </div>

            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Not Attending</p>
              <h3 className="mt-2 text-2xl font-bold text-red-600">
                {declined}
              </h3>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Guest Responses
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  People who have submitted their RSVP.
                </p>
              </div>

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as typeof filter)
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="All">All Responses</option>
                <option value="Confirmed">Attending</option>
                <option value="Declined">Not Attending</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Guest Name</th>
                    <th className="px-5 py-3">Response</th>
                    <th className="px-5 py-3">Submitted At</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredResponses.map((response) => (
                    <tr key={response.id} className="border-t">
                      <td className="px-5 py-4 font-medium text-slate-900">
                        {response.name}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            response.status === 'Confirmed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {response.status === 'Confirmed'
                            ? 'Attending'
                            : 'Not Attending'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {new Date(response.submittedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}

                  {filteredResponses.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-5 py-8 text-center text-slate-500"
                      >
                        No responses yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {!selectedEventId && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Choose an event to view its guest responses.
        </div>
      )}
    </div>
  )
}
