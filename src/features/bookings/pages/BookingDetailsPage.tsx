import { CalendarDays, Check, CircleX, Clock, Pencil, Phone, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { SuccessMessage } from '../../../components/feedback/SuccessMessage'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { daysUntil, formatDate, formatDateTime } from '../../../lib/date'
import { formatCurrency } from '../../../lib/utils'
import { cancelBooking } from '../../../services/bookings.service'
import type { Booking } from '../../../types/booking'
import { useAuth } from '../../auth/hooks/useAuth'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { useProvider } from '../../services/hooks/useProvider'
import { CATEGORY_META } from '../../services/utils/categories'
import { BookingStatusBadge } from '../components/BookingStatusBadge'
import { CancelBookingModal } from '../components/CancelBookingModal'
import { PageBack } from '../components/PageBack'
import { ProviderSummary } from '../components/ProviderSummary'
import { useBooking } from '../hooks/useBooking'
import { canCancel, canEdit, getDisplayStatus } from '../utils/bookingStatus'
import { readFlash } from '../utils/flash'

function countdown(date: string): string | null {
  const days = daysUntil(date)
  if (days < 0) return null
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

const STATUS_MESSAGE = {
  pending: 'Waiting for the provider to review your request. You can still edit or cancel it.',
  confirmed: 'The provider has confirmed your date. It is now reserved for you.',
  completed: 'This event has taken place. We hope it was wonderful.',
  cancelled: 'This booking was cancelled and the date was released.',
} as const

export function BookingDetailsPage() {
  const { bookingId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { state, reload, setBooking } = useBooking(user?.id, bookingId)
  const [flash, setFlash] = useState<string | null>(() => readFlash(location.state))
  const providerId = state.status === 'ready' ? state.booking.providerId : undefined
  const { state: providerState } = useProvider(providerId)

  const [askCancel, setAskCancel] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)

  // Clear the navigation state once read so a refresh does not repeat the message.
  useEffect(() => {
    if (readFlash(location.state)) navigate(location.pathname, { replace: true, state: null })
  }, [location.state, location.pathname, navigate])

  if (state.status === 'loading') return <LoadingState fullPage label="Loading your booking…" />

  if (state.status === 'not-found') {
    return (
      <div>
        <PageBack to="/dashboard/bookings">Back to my bookings</PageBack>
        <EmptyState
          title="We could not find this booking"
          description="It may have been removed, or the link is incorrect."
          action={<Link to="/dashboard/bookings" className={buttonStyles()}>View my bookings</Link>}
        />
      </div>
    )
  }

  if (state.status === 'error') {
    return (
      <div>
        <PageBack to="/dashboard/bookings">Back to my bookings</PageBack>
        <ErrorMessage
          title="We could not load this booking"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      </div>
    )
  }

  const { booking } = state
  const display = getDisplayStatus(booking)
  const unit = booking.providerCategory === 'makeup' ? 'People' : 'Guests'

  async function confirmCancel(current: Booking) {
    if (!user || isCancelling) return
    setIsCancelling(true)
    setCancelError(null)
    try {
      setBooking(await cancelBooking(user.id, current.id))
      setFlash(`Your booking with ${current.providerName} was cancelled.`)
      setAskCancel(false)
    } catch (caught) {
      setCancelError(caught instanceof Error ? caught.message : 'We could not cancel this booking. Please try again.')
    } finally {
      setIsCancelling(false)
    }
  }

  const rows: { label: string; value: string; icon?: typeof Clock }[] = [
    { label: 'Event type', value: CATEGORY_LABELS[booking.eventType] },
    { label: 'Event date', value: `${formatDate(booking.date)}${countdown(booking.date) && booking.status !== 'cancelled' ? ` · ${countdown(booking.date)}` : ''}`, icon: CalendarDays },
    { label: unit, value: String(booking.guestCount), icon: Users },
    { label: 'Package', value: booking.packageName ?? 'To be agreed with the provider' },
    { label: 'Contact', value: `${booking.contactName} · ${booking.contactPhone}`, icon: Phone },
    ...(booking.eventTitle ? [{ label: 'Linked event', value: booking.eventTitle }] : []),
  ]

  const steps = [
    { label: 'Request sent', detail: formatDateTime(booking.createdAt), done: true },
    booking.status === 'cancelled'
      ? { label: 'Cancelled', detail: `${booking.cancelledBy === 'provider' ? 'By the provider' : 'By you'} · ${formatDateTime(booking.updatedAt)}`, done: true, cancelled: true }
      : { label: 'Provider confirmation', detail: booking.status === 'pending' ? 'Waiting for a reply' : 'Confirmed', done: booking.status === 'confirmed' },
    ...(booking.status === 'cancelled' ? [] : [{ label: 'Event day', detail: formatDate(booking.date), done: display === 'completed' }]),
  ]

  return (
    <section>
      <PageBack to="/dashboard/bookings">Back to my bookings</PageBack>

      {flash && <SuccessMessage className="mb-6" message={flash} />}

      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-muted-dark">{CATEGORY_META[booking.providerCategory].label}</p>
          <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{booking.providerName}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-dark">{STATUS_MESSAGE[display]}</p>
        </div>
        <BookingStatusBadge booking={booking} className="self-start" />
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <Card as="section" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="font-display text-2xl font-semibold text-ink">Request details</h2>
            <dl className="mt-4 divide-y divide-champagne">
              {rows.map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-6">
                  <dt className="text-sm text-muted-dark">{label}</dt>
                  <dd className="text-sm font-medium text-ink sm:text-right">{value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-6 py-3">
                <dt className="text-sm font-medium text-ink">{booking.packageName ? 'Estimated total' : 'Starting from'}</dt>
                <dd className="font-display text-xl font-semibold text-burgundy">{formatCurrency(booking.totalPrice)}</dd>
              </div>
            </dl>
            {booking.notes && (
              <div className="mt-2 rounded-2xl bg-champagne-light p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-dark">Your message</h3>
                <p className="mt-1 whitespace-pre-line text-sm text-ink">{booking.notes}</p>
              </div>
            )}
          </Card>

          <Card as="section" aria-labelledby="progress-heading">
            <h2 id="progress-heading" className="font-display text-2xl font-semibold text-ink">Progress</h2>
            <ol className="mt-5 space-y-5">
              {steps.map((step) => {
                const cancelled = 'cancelled' in step && step.cancelled
                return (
                  <li key={step.label} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                        cancelled ? 'border-red-200 bg-red-50 text-red-900' : step.done ? 'border-forest bg-forest text-ivory' : 'border-champagne-dark bg-white text-muted'
                      }`}
                    >
                      {cancelled ? <CircleX className="h-4 w-4" /> : step.done ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {step.label}
                        <span className="sr-only">{step.done ? ' (done)' : ' (not yet)'}</span>
                      </p>
                      <p className="text-sm text-muted-dark">{step.detail}</p>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Card>
        </div>

        <aside aria-label="Provider and actions" className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <Card>
            {providerState.status === 'ready' ? (
              <ProviderSummary provider={providerState.provider} />
            ) : (
              <p className="text-sm text-muted-dark">
                {providerState.status === 'loading' ? 'Loading provider…' : 'This provider is no longer listed.'}
              </p>
            )}
            {(canEdit(booking) || canCancel(booking)) && (
              <div className="mt-5 flex flex-col gap-2 border-t border-champagne pt-5">
                {canEdit(booking) && (
                  <Link to={`/dashboard/bookings/${booking.id}/edit`} className={buttonStyles({ variant: 'secondary', fullWidth: true })}>
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    Edit request
                  </Link>
                )}
                {canCancel(booking) && (
                  <Button variant="danger" fullWidth onClick={() => { setCancelError(null); setAskCancel(true) }}>
                    <X className="h-4 w-4" aria-hidden="true" />
                    Cancel booking
                  </Button>
                )}
              </div>
            )}
          </Card>
          <p className="px-1 text-xs text-muted-dark">Requested {formatDateTime(booking.createdAt)}{booking.updatedAt !== booking.createdAt ? ` · Updated ${formatDateTime(booking.updatedAt)}` : ''}</p>
        </aside>
      </div>

      <CancelBookingModal
        booking={askCancel ? booking : null}
        isCancelling={isCancelling}
        error={cancelError}
        onConfirm={() => void confirmCancel(booking)}
        onClose={() => setAskCancel(false)}
      />
    </section>
  )
}
