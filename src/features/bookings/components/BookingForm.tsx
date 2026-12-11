import { CalendarDays, Phone, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Select } from '../../../components/forms/Select'
import { Textarea } from '../../../components/forms/Textarea'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { useForm } from '../../../hooks/useForm'
import { formatDate, isPastDate, todayISO } from '../../../lib/date'
import { formatCurrency } from '../../../lib/utils'
import { BookingError } from '../../../services/bookings.service'
import type { BookingUpdateInput } from '../../../types/booking'
import type { ServiceProvider } from '../../../types/provider'
import { CATEGORY_LABELS, EVENT_CATEGORIES } from '../../events/utils/eventCategories'
import type { ManagedEvent } from '../../events/types/managedEvent'
import { CATEGORY_META } from '../../services/utils/categories'
import { createBookingValidator, maxHeadcount, NOTES_MAX_LENGTH, toBookingInput } from '../utils/bookingForm'
import type { BookingFormValues } from '../utils/bookingForm'
import { ProviderSummary } from './ProviderSummary'

interface BookingFormProps {
  provider: ServiceProvider
  initialValues: BookingFormValues
  /** Title of the event the booking was linked to when it was first saved (edit mode). */
  initialEventTitle?: string
  unavailableDates: string[]
  /** The customer's own events, offered as an optional link. */
  events: ManagedEvent[]
  contactName: string
  submitLabel: string
  submittingLabel: string
  cancelHref: string
  onSubmit: (input: BookingUpdateInput) => Promise<void>
}

const DATE_ERROR_CODES = new Set(['date_unavailable', 'invalid_date', 'duplicate'])

export function BookingForm({
  provider,
  initialValues,
  initialEventTitle,
  unavailableDates,
  events,
  contactName,
  submitLabel,
  submittingLabel,
  cancelHref,
  onSubmit,
}: BookingFormProps) {
  const validate = useMemo(() => createBookingValidator({ provider, unavailableDates }), [provider, unavailableDates])
  const form = useForm<BookingFormValues>(initialValues, validate)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // A date problem found by the service, shown on the date field until the date changes.
  const [dateServerError, setDateServerError] = useState<{ date: string; message: string } | null>(null)

  const meta = CATEGORY_META[provider.category]
  const limit = maxHeadcount(provider)
  const selectedPackage = provider.packages.find((pack) => pack.id === form.values.packageId)
  const estimate = selectedPackage?.price ?? provider.startingPrice
  const today = todayISO()

  const upcomingEvents = events.filter((event) => !isPastDate(event.date))
  const eventOptions = [...upcomingEvents.map((event) => ({ id: event.id, title: event.title }))]
  // Keep the linked event selectable in edit mode even if it is no longer in the list.
  if (initialValues.eventId && !eventOptions.some((option) => option.id === initialValues.eventId)) {
    eventOptions.unshift({ id: initialValues.eventId, title: initialEventTitle ?? 'Linked event' })
  }

  const upcomingTaken = unavailableDates.filter((date) => date >= today).slice(0, 4)
  const dateHint = upcomingTaken.length
    ? `Already taken: ${upcomingTaken.map(formatDate).join(', ')}${unavailableDates.filter((d) => d >= today).length > upcomingTaken.length ? ' and more' : ''}.`
    : undefined

  const dateError = form.errors.date ?? (dateServerError && dateServerError.date === form.values.date ? dateServerError.message : undefined)

  function chooseEvent(eventId: string) {
    form.setValue('eventId', eventId)
    const event = upcomingEvents.find((candidate) => candidate.id === eventId)
    if (!event) return
    form.setValue('eventType', event.category)
    form.setValue('date', event.date)
    if (provider.category !== 'makeup') form.setValue('guestCount', String(event.maxGuests))
  }

  const handle = form.handleSubmit(async (values) => {
    setSubmitting(true)
    setSubmitError(null)
    setDateServerError(null)
    const title = upcomingEvents.find((event) => event.id === values.eventId)?.title ?? (values.eventId === initialValues.eventId ? initialEventTitle : undefined)
    try {
      await onSubmit(toBookingInput(values, contactName, title))
    } catch (error) {
      if (error instanceof BookingError && DATE_ERROR_CODES.has(error.code)) {
        setDateServerError({ date: values.date, message: error.message })
        requestAnimationFrame(() => document.querySelector<HTMLElement>('input[name="date"]')?.focus())
      } else {
        setSubmitError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
      }
      setSubmitting(false)
    }
  })

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <Card as="section" aria-label="Booking details">
        <form onSubmit={handle} noValidate className="space-y-5">
          {submitError && <ErrorMessage title="We could not save your request" message={submitError} />}

          {eventOptions.length > 0 && (
            <FormField label="Link to one of your events" optional hint="We will fill in the date and guest count for you.">
              {(field) => (
                <Select {...field} name="eventId" value={form.values.eventId} onChange={(event) => chooseEvent(event.target.value)}>
                  <option value="">Not linked to an event</option>
                  {eventOptions.map((option) => (
                    <option key={option.id} value={option.id}>{option.title}</option>
                  ))}
                </Select>
              )}
            </FormField>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Type of event" error={form.errors.eventType}>
              {(field) => (
                <Select
                  {...field}
                  name="eventType"
                  value={form.values.eventType}
                  onChange={(event) => form.setValue('eventType', event.target.value as BookingFormValues['eventType'])}
                  onBlur={() => form.touch('eventType')}
                >
                  <option value="">Select…</option>
                  {EVENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>{CATEGORY_LABELS[category]}</option>
                  ))}
                </Select>
              )}
            </FormField>

            <FormField label="Event date" error={dateError} hint={dateHint}>
              {(field) => (
                <Input
                  {...field}
                  type="date"
                  name="date"
                  icon={CalendarDays}
                  min={today}
                  value={form.values.date}
                  onChange={(event) => form.setValue('date', event.target.value)}
                  onBlur={() => form.touch('date')}
                />
              )}
            </FormField>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label={meta.headcountLabel}
              error={form.errors.guestCount}
              hint={provider.category === 'venue' ? `This venue hosts up to ${limit} guests.` : undefined}
            >
              {(field) => (
                <Input
                  {...field}
                  type="number"
                  name="guestCount"
                  icon={Users}
                  inputMode="numeric"
                  min={1}
                  max={limit}
                  placeholder="e.g. 120"
                  value={form.values.guestCount}
                  onChange={(event) => form.setValue('guestCount', event.target.value)}
                  onBlur={() => form.touch('guestCount')}
                />
              )}
            </FormField>

            <FormField label="Package" optional hint="You can change this later while the request is pending.">
              {(field) => (
                <Select {...field} name="packageId" value={form.values.packageId} onChange={(event) => form.setValue('packageId', event.target.value)}>
                  <option value="">Not sure yet</option>
                  {provider.packages.map((pack) => (
                    <option key={pack.id} value={pack.id}>{pack.name} — {formatCurrency(pack.price)}</option>
                  ))}
                </Select>
              )}
            </FormField>
          </div>

          <FormField label="Phone number" error={form.errors.phone} hint="The provider uses this to confirm details.">
            {(field) => (
              <Input
                {...field}
                type="tel"
                name="phone"
                icon={Phone}
                autoComplete="tel"
                placeholder="+20 100 123 4567"
                value={form.values.phone}
                onChange={(event) => form.setValue('phone', event.target.value)}
                onBlur={() => form.touch('phone')}
              />
            )}
          </FormField>

          <FormField
            label="Message to the provider"
            optional
            error={form.errors.notes}
            hint={`${form.values.notes.length}/${NOTES_MAX_LENGTH} characters`}
          >
            {(field) => (
              <Textarea
                {...field}
                name="notes"
                placeholder="Tell them about your plans, timings or special requests."
                value={form.values.notes}
                onChange={(event) => form.setValue('notes', event.target.value)}
                onBlur={() => form.touch('notes')}
              />
            )}
          </FormField>

          <div className="flex flex-col-reverse gap-3 border-t border-champagne pt-5 sm:flex-row sm:justify-end">
            <Link to={cancelHref} className={buttonStyles({ variant: 'secondary', size: 'lg' })}>
              Cancel
            </Link>
            <Button type="submit" size="lg" loading={submitting}>
              {submitting ? submittingLabel : submitLabel}
            </Button>
          </div>
        </form>
      </Card>

      <aside aria-label="Request summary" className="lg:sticky lg:top-24 lg:self-start">
        <Card>
          <ProviderSummary provider={provider} />
          <dl className="mt-5 space-y-3 border-t border-champagne pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-dark">Package</dt>
              <dd className="text-right font-medium text-ink">{selectedPackage?.name ?? 'To be agreed'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-dark">Date</dt>
              <dd className="text-right font-medium text-ink">{form.values.date && !form.errors.date ? formatDate(form.values.date) : 'Not chosen'}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-champagne pt-3">
              <dt className="font-medium text-ink">{selectedPackage ? 'Estimated total' : 'Starting from'}</dt>
              <dd className="font-display text-xl font-semibold text-burgundy">{formatCurrency(estimate)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-muted-dark">
            This is a request, not a payment. {provider.name} will confirm the date and send a final quote.
          </p>
        </Card>
      </aside>
    </div>
  )
}
