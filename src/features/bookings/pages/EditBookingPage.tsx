import { Link, useNavigate, useParams } from 'react-router-dom'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { PageHeader } from '../../../components/ui/PageHeader'
import { updateBooking } from '../../../services/bookings.service'
import { useAuth } from '../../auth/hooks/useAuth'
import { useProvider } from '../../services/hooks/useProvider'
import { BookingForm } from '../components/BookingForm'
import { PageBack } from '../components/PageBack'
import { useBooking } from '../hooks/useBooking'
import { useBookingFormData } from '../hooks/useBookingFormData'
import { canEdit } from '../utils/bookingStatus'
import { valuesFromBooking } from '../utils/bookingForm'
import { createFlashState } from '../utils/flash'

export function EditBookingPage() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { state: bookingState, reload } = useBooking(user?.id, bookingId)
  const providerId = bookingState.status === 'ready' ? bookingState.booking.providerId : undefined
  const { state: providerState } = useProvider(providerId)
  const { state: formData } = useBookingFormData(providerId)
  const detailsTo = `/dashboard/bookings/${bookingId ?? ''}`

  if (bookingState.status === 'loading' || (providerId && (providerState.status === 'loading' || formData.status === 'loading'))) {
    return <LoadingState fullPage label="Loading your request…" />
  }

  if (bookingState.status === 'not-found') {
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

  if (bookingState.status === 'error' || providerState.status === 'error' || formData.status === 'error' || !user) {
    return (
      <div>
        <PageBack to="/dashboard/bookings">Back to my bookings</PageBack>
        <ErrorMessage
          title="We could not open this request"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      </div>
    )
  }

  if (bookingState.status !== 'ready') return null
  const { booking } = bookingState

  if (!canEdit(booking)) {
    return (
      <div>
        <PageBack to={detailsTo}>Back to booking</PageBack>
        <EmptyState
          title="This request can no longer be edited"
          description="Only pending requests whose date has not passed can be changed. You can send the provider a new request instead."
          action={<Link to={detailsTo} className={buttonStyles()}>View booking</Link>}
        />
      </div>
    )
  }

  if (providerState.status !== 'ready' || formData.status !== 'ready') {
    return (
      <div>
        <PageBack to={detailsTo}>Back to booking</PageBack>
        <EmptyState
          title="This provider is no longer available"
          description="The listing was removed, so this request cannot be edited. You can cancel it from your bookings."
          action={<Link to={detailsTo} className={buttonStyles()}>View booking</Link>}
        />
      </div>
    )
  }

  const { provider } = providerState

  return (
    <section>
      <PageBack to={detailsTo}>Back to booking</PageBack>
      <PageHeader title="Edit your request" description={`Update your details for ${provider.name}. They will see the changes right away.`} />
      <BookingForm
        key={booking.id}
        provider={provider}
        initialValues={valuesFromBooking(booking)}
        initialEventTitle={booking.eventTitle}
        unavailableDates={formData.unavailableDates}
        events={formData.events}
        contactName={booking.contactName}
        submitLabel="Save changes"
        submittingLabel="Saving…"
        cancelHref={detailsTo}
        onSubmit={async (input) => {
          await updateBooking(user.id, booking.id, input)
          navigate(`/dashboard/bookings/${booking.id}`, { replace: true, state: createFlashState('Your changes were saved.') })
        }}
      />
    </section>
  )
}
