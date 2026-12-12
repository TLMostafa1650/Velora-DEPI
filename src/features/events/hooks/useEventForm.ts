import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { EventFormErrors, EventFormValues, EventInput } from '../types/managedEvent'
import { formValuesToEventInput } from '../utils/eventFormMapping'
import { hasErrors, validateEventForm } from '../utils/validateEventForm'

type FieldName = keyof EventFormValues

// The order fields appear on screen: used to find the first invalid one.
const VALIDATED_FIELDS: FieldName[] = [
  'title',
  'description',
  'category',
  'date',
  'startTime',
  'endTime',
  'location',
  'maxGuests',
]

/** The DOM id of a field. The form and the focus logic must agree on it. */
export function fieldId(field: FieldName): string {
  return `event-form-${field}`
}

interface UseEventFormOptions {
  initialValues: EventFormValues
  /** Edit mode for events that already started: skip the "not in the past" rules. */
  allowPastDate: boolean
  onSubmit: (input: EventInput) => Promise<void>
}

export function useEventForm({ initialValues, allowPastDate, onSubmit }: UseEventFormOptions) {
  // initialValues is only read once. Pages remount the form (key) to load new data.
  const [values, setValues] = useState<EventFormValues>(initialValues)
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // A ref updates instantly, so a very fast double click cannot sneak through
  // before React re-renders with isSubmitting = true.
  const submittingRef = useRef(false)

  const allErrors = validateEventForm(values, { allowPastDate })

  // Show an error only after the user left the field, or after pressing Save.
  const errors: EventFormErrors = {}
  for (const field of VALIDATED_FIELDS) {
    const message = allErrors[field]
    if (message && (submitAttempted || touched[field])) {
      errors[field] = message
    }
  }

  function setValue<K extends FieldName>(field: K, value: EventFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function touch(field: FieldName) {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return

    setSubmitAttempted(true)
    setSubmitError(null)

    if (hasErrors(allErrors)) {
      const firstInvalid = VALIDATED_FIELDS.find((field) => allErrors[field])
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus()
      return
    }

    const input = formValuesToEventInput(values)
    if (!input) {
      setSubmitError('Check the form and try again.')
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      await onSubmit(input)
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Something went wrong. Please try again.',
      )
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return { values, errors, isSubmitting, submitError, setValue, touch, handleSubmit }
}