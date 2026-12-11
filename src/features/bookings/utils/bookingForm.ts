import { isPastDate, isValidISODate } from '../../../lib/date'
import type { FormErrors } from '../../../hooks/useForm'
import type { Booking, BookingUpdateInput } from '../../../types/booking'
import type { EventCategory } from '../../../types/event'
import type { ServiceProvider } from '../../../types/provider'
import { EVENT_CATEGORIES } from '../../events/utils/eventCategories'

// A `type` (not an interface) so it satisfies useForm's index-signature constraint.
export type BookingFormValues = {
  eventId: string
  eventType: EventCategory | ''
  date: string
  guestCount: string
  packageId: string
  phone: string
  notes: string
}

export const NOTES_MAX_LENGTH = 500
export const MAKEUP_MAX_PEOPLE = 30
export const DEFAULT_MAX_GUESTS = 5000

export function maxHeadcount(provider: Pick<ServiceProvider, 'category' | 'capacity'>): number {
  if (provider.category === 'venue' && provider.capacity) return provider.capacity
  return provider.category === 'makeup' ? MAKEUP_MAX_PEOPLE : DEFAULT_MAX_GUESTS
}

export function emptyBookingValues(phone = '', packageId = ''): BookingFormValues {
  return { eventId: '', eventType: '', date: '', guestCount: '', packageId, phone, notes: '' }
}

export function valuesFromBooking(booking: Booking): BookingFormValues {
  return {
    eventId: booking.eventId ?? '',
    eventType: booking.eventType,
    date: booking.date,
    guestCount: String(booking.guestCount),
    packageId: booking.packageId ?? '',
    phone: booking.contactPhone,
    notes: booking.notes ?? '',
  }
}

const PHONE_CHARS = /^[0-9+\-\s()]+$/

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim()
  if (!PHONE_CHARS.test(trimmed)) return false
  const digits = trimmed.replace(/\D/g, '').length
  return digits >= 8 && digits <= 15
}

export interface BookingValidationContext {
  provider: Pick<ServiceProvider, 'category' | 'capacity'>
  unavailableDates: string[]
}

/** Builds the validator for useForm. Create it with useMemo so its identity stays stable. */
export function createBookingValidator({ provider, unavailableDates }: BookingValidationContext) {
  const limit = maxHeadcount(provider)
  const unit = provider.category === 'makeup' ? 'people' : 'guests'

  return (values: BookingFormValues): FormErrors<BookingFormValues> => {
    const errors: FormErrors<BookingFormValues> = {}

    if (!values.eventType) {
      errors.eventType = 'Choose the type of event.'
    } else if (!EVENT_CATEGORIES.includes(values.eventType)) {
      errors.eventType = 'Choose one of the listed event types.'
    }

    if (!values.date) {
      errors.date = 'Choose the date of your event.'
    } else if (!isValidISODate(values.date)) {
      errors.date = 'Enter a valid date.'
    } else if (isPastDate(values.date)) {
      errors.date = 'Choose a date that is today or later.'
    } else if (unavailableDates.includes(values.date)) {
      errors.date = 'This provider is not available on that date. Please choose another day.'
    }

    const count = Number(values.guestCount)
    if (values.guestCount.trim() === '') {
      errors.guestCount = `Enter the number of ${unit}.`
    } else if (!Number.isInteger(count) || count < 1) {
      errors.guestCount = 'Enter a whole number of at least 1.'
    } else if (count > limit) {
      errors.guestCount =
        provider.category === 'venue'
          ? `This venue hosts up to ${limit} guests.`
          : `Enter ${limit.toLocaleString('en-US')} ${unit} or fewer.`
    }

    if (!values.phone.trim()) {
      errors.phone = 'Enter a phone number so the provider can reach you.'
    } else if (!isValidPhone(values.phone)) {
      errors.phone = 'Enter a valid phone number, for example +20 100 123 4567.'
    }

    if (values.notes.length > NOTES_MAX_LENGTH) {
      errors.notes = `Keep your message under ${NOTES_MAX_LENGTH} characters.`
    }

    return errors
  }
}

/** Call only after validation has passed. */
export function toBookingInput(
  values: BookingFormValues,
  contactName: string,
  eventTitle: string | undefined,
): BookingUpdateInput {
  return {
    eventId: values.eventId || undefined,
    eventTitle: values.eventId ? eventTitle : undefined,
    eventType: values.eventType as EventCategory,
    date: values.date,
    guestCount: Number(values.guestCount),
    packageId: values.packageId || undefined,
    contactName,
    contactPhone: values.phone.trim(),
    notes: values.notes.trim() || undefined,
  }
}
