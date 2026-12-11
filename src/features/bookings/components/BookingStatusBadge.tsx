import type { Booking } from '../../../types/booking'
import { getDisplayStatus, STATUS_META } from '../utils/bookingStatus'

export function BookingStatusBadge({ booking, className = '' }: { booking: Pick<Booking, 'status' | 'date'>; className?: string }) {
  const { label, icon: Icon, className: tone } = STATUS_META[getDisplayStatus(booking)]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${tone} ${className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
