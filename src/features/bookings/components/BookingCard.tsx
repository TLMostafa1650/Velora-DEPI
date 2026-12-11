import { CalendarDays, Package, Pencil, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Button } from '../../../components/ui/Button'
import { formatDate } from '../../../lib/date'
import { formatCurrency } from '../../../lib/utils'
import type { Booking } from '../../../types/booking'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { CATEGORY_META } from '../../services/utils/categories'
import { canCancel, canEdit } from '../utils/bookingStatus'
import { BookingStatusBadge } from './BookingStatusBadge'

interface BookingCardProps {
  booking: Booking
  onCancel: (booking: Booking) => void
}

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const detailsHref = `/dashboard/bookings/${booking.id}`
  const Icon = CATEGORY_META[booking.providerCategory].icon

  return (
    <Card as="article" aria-labelledby={`booking-${booking.id}-title`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-champagne-light text-burgundy">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted-dark">{CATEGORY_META[booking.providerCategory].label}</p>
            <h3 id={`booking-${booking.id}-title`} className="font-display text-xl font-semibold text-ink">
              <Link to={detailsHref} className="rounded hover:text-burgundy hover:underline hover:underline-offset-4">
                {booking.providerName}
              </Link>
            </h3>
            {booking.eventTitle && <p className="mt-0.5 truncate text-sm text-muted-dark">For {booking.eventTitle}</p>}
          </div>
        </div>
        <BookingStatusBadge booking={booking} className="self-start" />
      </div>

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-start gap-2">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <dt className="sr-only">Event date</dt>
            <dd className="text-ink">{formatDate(booking.date)}</dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <dt className="sr-only">{booking.providerCategory === 'makeup' ? 'People' : 'Guests'}</dt>
            <dd className="text-ink">
              {booking.guestCount} {booking.providerCategory === 'makeup' ? (booking.guestCount === 1 ? 'person' : 'people') : booking.guestCount === 1 ? 'guest' : 'guests'}
            </dd>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Package className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <dt className="sr-only">Package</dt>
            <dd className="text-ink">{booking.packageName ?? 'No package chosen'}</dd>
          </div>
        </div>
        <div>
          <dt className="text-xs text-muted-dark">Estimated total</dt>
          <dd className="font-semibold text-ink">{formatCurrency(booking.totalPrice)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-muted-dark">{CATEGORY_LABELS[booking.eventType]} event</p>

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-champagne pt-4">
        <Link to={detailsHref} className={buttonStyles({ variant: 'secondary', size: 'sm' })}>
          View details
        </Link>
        {canEdit(booking) && (
          <Link to={`${detailsHref}/edit`} className={buttonStyles({ variant: 'ghost', size: 'sm' })}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit request
          </Link>
        )}
        {canCancel(booking) && (
          <Button
            variant="ghost"
            size="sm"
            className="text-red-800 hover:bg-red-50"
            onClick={() => onCancel(booking)}
            aria-label={`Cancel booking with ${booking.providerName}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </Button>
        )}
      </div>
    </Card>
  )
}
