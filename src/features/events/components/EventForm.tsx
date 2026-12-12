import { Button } from '../../../components/ui/Button'
import { fieldId, useEventForm } from '../hooks/useEventForm'
import type { EventFormValues, EventInput } from '../types/managedEvent'
import { CATEGORY_LABELS, EVENT_CATEGORIES, isEventCategory } from '../utils/eventCategories'
import { toDateInputValue } from '../utils/eventStatus'
import { getControlClass } from '../utils/formStyles'
import { staggerStyle } from '../utils/motion'
import { CoverImageInput } from './CoverImageInput'
import { FormField } from '../../../components/forms/FormField'
import { Notice } from './Notice'

interface EventFormProps {
  initialValues: EventFormValues
  submitLabel: string
  /** True when editing an event that has already started or finished. */
  allowPastDate: boolean
  onSubmit: (input: EventInput) => Promise<void>
  onCancel: () => void
}

const sectionClass =
  'animate-fade-up space-y-5 rounded-2xl border border-champagne bg-white p-6 shadow-sm'

export function EventForm({
  initialValues,
  submitLabel,
  allowPastDate,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const { values, errors, isSubmitting, submitError, setValue, touch, handleSubmit } =
    useEventForm({ initialValues, allowPastDate, onSubmit })

  // Stops the date picker from offering past days (validation still enforces it).
  const minDate = allowPastDate ? undefined : toDateInputValue(new Date())

  function handleCategoryChange(value: string) {
    if (value === '') setValue('category', '')
    else if (isEventCategory(value)) setValue('category', value)
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(event)
      }}
      aria-busy={isSubmitting}
      className="max-w-3xl space-y-6"
    >
      <section className={sectionClass} style={staggerStyle(0)} aria-labelledby="form-basics">
        <h2 id="form-basics" className="text-lg font-semibold text-ink">
          Event basics
        </h2>

        <FormField id={fieldId('title')} label="Event title" error={errors.title}>
          {(control) => (
            <input
              {...control}
              type="text"
              value={values.title}
              onChange={(e) => setValue('title', e.target.value)}
              onBlur={() => touch('title')}
              placeholder="Sara and Omar's wedding"
              className={getControlClass(Boolean(errors.title))}
            />
          )}
        </FormField>

        <FormField
          id={fieldId('description')}
          label="Description"
          hint="Tell guests what to expect."
          error={errors.description}
        >
          {(control) => (
            <textarea
              {...control}
              rows={5}
              value={values.description}
              onChange={(e) => setValue('description', e.target.value)}
              onBlur={() => touch('description')}
              className={getControlClass(Boolean(errors.description), true)}
            />
          )}
        </FormField>

        <FormField id={fieldId('category')} label="Category" error={errors.category}>
          {(control) => (
            <select
              {...control}
              value={values.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              onBlur={() => touch('category')}
              className={getControlClass(Boolean(errors.category))}
            >
              <option value="">Choose a category</option>
              {EVENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </section>

      <section className={sectionClass} style={staggerStyle(1)} aria-labelledby="form-when-where">
        <h2 id="form-when-where" className="text-lg font-semibold text-ink">
          When and where
        </h2>

        <div className="grid gap-5 sm:grid-cols-3">
          <FormField id={fieldId('date')} label="Date" error={errors.date}>
            {(control) => (
              <input
                {...control}
                type="date"
                min={minDate}
                value={values.date}
                onChange={(e) => setValue('date', e.target.value)}
                onBlur={() => touch('date')}
                className={getControlClass(Boolean(errors.date))}
              />
            )}
          </FormField>

          <FormField id={fieldId('startTime')} label="Starts at" error={errors.startTime}>
            {(control) => (
              <input
                {...control}
                type="time"
                value={values.startTime}
                onChange={(e) => setValue('startTime', e.target.value)}
                onBlur={() => touch('startTime')}
                className={getControlClass(Boolean(errors.startTime))}
              />
            )}
          </FormField>

          <FormField id={fieldId('endTime')} label="Ends at" error={errors.endTime}>
            {(control) => (
              <input
                {...control}
                type="time"
                value={values.endTime}
                onChange={(e) => setValue('endTime', e.target.value)}
                onBlur={() => touch('endTime')}
                className={getControlClass(Boolean(errors.endTime))}
              />
            )}
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <FormField id={fieldId('location')} label="Location" error={errors.location}>
              {(control) => (
                <input
                  {...control}
                  type="text"
                  value={values.location}
                  onChange={(e) => setValue('location', e.target.value)}
                  onBlur={() => touch('location')}
                  placeholder="Venue and city"
                  className={getControlClass(Boolean(errors.location))}
                />
              )}
            </FormField>
          </div>

          <FormField
            id={fieldId('maxGuests')}
            label="Maximum guests"
            hint="Whole number, e.g. 150."
            error={errors.maxGuests}
          >
            {(control) => (
              <input
                {...control}
                type="text"
                inputMode="numeric"
                value={values.maxGuests}
                onChange={(e) => setValue('maxGuests', e.target.value)}
                onBlur={() => touch('maxGuests')}
                className={getControlClass(Boolean(errors.maxGuests))}
              />
            )}
          </FormField>
        </div>
      </section>

      <section className={sectionClass} style={staggerStyle(2)} aria-labelledby="form-cover">
        <h2 id="form-cover" className="text-lg font-semibold text-ink">
          Cover image
        </h2>
        <CoverImageInput
          value={values.coverImage}
          onChange={(dataUrl) => setValue('coverImage', dataUrl)}
        />
      </section>

      {submitError ? <Notice variant="error">{submitError}</Notice> : null}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
