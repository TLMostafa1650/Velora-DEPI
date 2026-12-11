import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { formatDate } from '../../../lib/date'
import type { Booking } from '../../../types/booking'

interface CancelBookingModalProps {
  booking: Booking | null
  isCancelling: boolean
  error: string | null
  onConfirm: () => void
  onClose: () => void
}

export function CancelBookingModal({ booking, isCancelling, error, onConfirm, onClose }: CancelBookingModalProps) {
  return (
    <Modal
      open={booking !== null}
      onClose={() => {
        // Ignore Esc, the backdrop and the close button while the request is running.
        if (!isCancelling) onClose()
      }}
      size="sm"
      title="Cancel this booking?"
      description={booking ? `${booking.providerName} · ${formatDate(booking.date)}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isCancelling}>
            Keep booking
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={isCancelling}>
            {isCancelling ? 'Cancelling…' : 'Yes, cancel booking'}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink">
        The provider will be told and the date will be released. You can send a new request later, but the date may no longer be free.
      </p>
      {error && <ErrorMessage className="mt-4" message={error} />}
    </Modal>
  )
}
