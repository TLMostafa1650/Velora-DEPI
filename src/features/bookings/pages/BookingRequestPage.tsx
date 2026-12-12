import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { PageHeader } from '../../../components/ui/PageHeader'
import { createBooking } from '../../../services/bookings.service'
import { useAuth } from '../../auth/hooks/useAuth'
import { useProvider } from '../../services/hooks/useProvider'
import { BookingForm } from '../components/BookingForm'
import { PageBack } from '../components/PageBack'
import { useBookingFormData } from '../hooks/useBookingFormData'
import { emptyBookingValues } from '../utils/bookingForm'
import { createFlashState } from '../utils/flash'

export function BookingRequestPage() {
  const { providerId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { state: providerState, reload: reloadProvider } = useProvider(providerId)
  const { state: formData, reload: reloadFormData } = useBookingFormData(providerId)
  const backTo = providerId ? `/services/${providerId}` : '/services'

  if (providerState.status === 'loading' || (providerState.status === 'ready' && formData.status === 'loading')) {
    return <LoadingState fullPage label="Preparing your request…" />
  }

  if (providerState.status === 'not-found') {
    return (
      <div>
        <PageBack to="/services">Back to services</PageBack>
        <EmptyState
          title="We could not find this provider"
          description="The listing may have been removed, so a booking request cannot be sent."
          action={<Link to="/services" className={buttonStyles()}>Browse all services</Link>}
        />
      </div>
    )
  }

  if (providerState.status === 'error' || formData.status === 'error' || !user) {
    return (
      <div>
        <PageBack to={backTo}>Back</PageBack>
        <ErrorMessage
          title="We could not open the booking form"
          message="Check your connection and try again."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                reloadProvider()
                reloadFormData()
              }}
            >
              Try again
            </Button>
          }
        />
      </div>
    )
  }

  if (formData.status !== 'ready') return null
  const { provider } = providerState
  // ?package=... pre-selects a package, but only one this provider really offers.
  const requestedPackage = searchParams.get('package') ?? ''
  const packageId = provider.packages.some((pack) => pack.id === requestedPackage) ? requestedPackage : ''

  return (
    <section>
      <PageBack to={backTo}>{`Back to ${provider.name}`}</PageBack>
      <PageHeader
        title="Request a booking"
        description={`Tell ${provider.name} about your event. They will confirm availability and send a final quote.`}
      />
      <BookingForm
        key={provider.id}
        provider={provider}
        initialValues={emptyBookingValues(user.phone ?? '', packageId)}
        unavailableDates={formData.unavailableDates}
        events={formData.events}
        contactName={user.fullName}
        submitLabel="Send booking request"
        submittingLabel="Sending request…"
        cancelHref={backTo}
        onSubmit={async (input) => {
          const booking = await createBooking(user.id, { ...input, providerId: provider.id })
          navigate(`/dashboard/bookings/${booking.id}`, {
            replace: true,
            state: createFlashState(`Your request was sent to ${provider.name}. We will show their reply here.`),
          })
        }}
      />
    </section>
  )
}
