import { Ticket, SearchX } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { SuccessMessage } from '../../../components/feedback/SuccessMessage'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { PageHeader } from '../../../components/ui/PageHeader'
import { cancelBooking } from '../../../services/bookings.service'
import type { Booking, BookingStatus } from '../../../types/booking'
import { useAuth } from '../../auth/hooks/useAuth'
import { BookingCard } from '../components/BookingCard'
import { CancelBookingModal } from '../components/CancelBookingModal'
import { useMyBookings } from '../hooks/useMyBookings'
import { getDisplayStatus, sortBookings } from '../utils/bookingStatus'

type Filter = 'all' | BookingStatus

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const isFilter = (value: string | null): value is Filter => FILTERS.some((filter) => filter.value === value)

export function MyBookingsPage() {
  const { user } = useAuth()
  const { bookings, isLoading, error, reload, replaceBooking } = useMyBookings(user?.id)
  const [params, setParams] = useSearchParams()
  const status = params.get('status')
  const filter: Filter = isFilter(status) ? status : 'all'

  const [pendingCancel, setPendingCancel] = useState<Booking | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  // A ref updates instantly, so a very fast double click cannot cancel twice.
  const inFlight = useRef(false)

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: bookings.length, pending: 0, confirmed: 0, cancelled: 0 }
    for (const booking of bookings) result[booking.status] += 1
    return result
  }, [bookings])

  const visible = useMemo(
    () => sortBookings(bookings.filter((booking) => filter === 'all' || booking.status === filter)),
    [bookings, filter],
  )

  function selectFilter(next: Filter) {
    setParams(next === 'all' ? {} : { status: next }, { replace: true })
  }

  function askToCancel(booking: Booking) {
    setCancelError(null)
    setPendingCancel(booking)
  }

  async function confirmCancel() {
    if (!pendingCancel || !user || inFlight.current) return
    inFlight.current = true
    setIsCancelling(true)
    setCancelError(null)
    try {
      const updated = await cancelBooking(user.id, pendingCancel.id)
      replaceBooking(updated)
      setMessage(`Your booking with ${updated.providerName} was cancelled.`)
      setPendingCancel(null)
    } catch (caught) {
      setCancelError(caught instanceof Error ? caught.message : 'We could not cancel this booking. Please try again.')
    } finally {
      inFlight.current = false
      setIsCancelling(false)
    }
  }

  const findButton = (
    <Link to="/services" className={buttonStyles()}>Find services</Link>
  )

  function renderContent() {
    if (isLoading) return <LoadingState label="Loading your bookings…" />

    if (error) {
      return (
        <ErrorMessage
          title="We could not load your bookings"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      )
    }

    if (bookings.length === 0) {
      return (
        <EmptyState
          icon={Ticket}
          title="You have no bookings yet"
          description="Browse venues, photographers, decorators, entertainers and makeup artists, then send a request."
          action={findButton}
        />
      )
    }

    return (
      <div className="space-y-5">
        <div role="group" aria-label="Filter bookings by status" className="flex flex-wrap gap-2">
          {FILTERS.map(({ value, label }) => {
            const active = filter === value
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => selectFilter(value)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-forest bg-forest text-ivory'
                    : 'border-champagne-dark bg-white text-ink hover:border-burgundy hover:text-burgundy'
                }`}
              >
                {label} <span className={active ? 'text-ivory/80' : 'text-muted-dark'}>({counts[value]})</span>
              </button>
            )
          })}
        </div>

        <p className="text-sm text-muted-dark" aria-live="polite">
          Showing {visible.length} of {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
        </p>

        {visible.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={`No ${filter} bookings`}
            description="Try another status to see your other requests."
            action={<Button variant="secondary" onClick={() => selectFilter('all')}>Show all bookings</Button>}
          />
        ) : (
          <ul className="space-y-4">
            {visible.map((booking) => (
              <li key={booking.id} data-status={getDisplayStatus(booking)}>
                <BookingCard booking={booking} onCancel={askToCancel} />
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="My bookings"
        description="Track your requests and manage the vendors you have booked."
        actions={bookings.length > 0 ? findButton : undefined}
      />
      {message && <SuccessMessage className="mb-6" message={message} />}
      {renderContent()}
      <CancelBookingModal
        booking={pendingCancel}
        isCancelling={isCancelling}
        error={cancelError}
        onConfirm={() => void confirmCancel()}
        onClose={() => setPendingCancel(null)}
      />
    </>
  )
}
