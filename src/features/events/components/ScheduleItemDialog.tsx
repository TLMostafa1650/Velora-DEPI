import { useEffect, useRef, useState } from 'react'
import type { FormEvent, SyntheticEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import type {
  ScheduleItemErrors,
  ScheduleItemFormField,
  ScheduleItemFormValues,
  ScheduleItemInput,
} from '../types/schedule'
import { formatTimeRange } from '../utils/eventFormat'
import { getControlClass } from '../utils/formStyles'
import { formValuesToScheduleInput } from '../utils/scheduleMapping'
import { hasScheduleItemErrors, validateScheduleItem } from '../utils/validateScheduleItem'
import { FormField } from '../../../components/forms/FormField'
import { Notice } from './Notice'

interface ScheduleItemDialogProps {
  heading: string
  submitLabel: string
  initialValues: ScheduleItemFormValues
  /** The event's own start and end time, used to validate the item. */
  eventWindow: { startTime: string; endTime: string }
  onSubmit: (input: ScheduleItemInput) => Promise<void>
  onCancel: () => void
}

const FIELD_IDS: Record<ScheduleItemFormField, string> = {
  title: 'schedule-item-title',
  startTime: 'schedule-item-start',
  endTime: 'schedule-item-end',
  description: 'schedule-item-description',
}

// The order fields appear on screen: used to find the first invalid one.
const FIELD_ORDER: ScheduleItemFormField[] = ['title', 'startTime', 'endTime', 'description']

export function ScheduleItemDialog({
  heading,
  submitLabel,
  initialValues,
  eventWindow,
  onSubmit,
  onCancel,
}: ScheduleItemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Captured at first render, before the dialog moves focus. Restored on unmount.
  const [previouslyFocused] = useState<HTMLElement | null>(() =>
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  )

  const [values, setValues] = useState<ScheduleItemFormValues>(initialValues)
  const [touched, setTouched] = useState<Partial<Record<ScheduleItemFormField, boolean>>>({})
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  // A ref updates instantly, so a very fast double click cannot submit twice.
  const submittingRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    // showModal() focuses the first focusable element, which is the title field.
    if (dialog && !dialog.open) dialog.showModal()

    return () => {
      previouslyFocused?.focus()
    }
  }, [previouslyFocused])

  const allErrors = validateScheduleItem(values, eventWindow)

  // Show an error only after the user left the field, or after pressing the submit button.
  const errors: ScheduleItemErrors = {}
  for (const field of FIELD_ORDER) {
    const message = allErrors[field]
    if (message && (submitAttempted || touched[field])) {
      errors[field] = message
    }
  }

  function setValue(field: ScheduleItemFormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function touch(field: ScheduleItemFormField) {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  // Fired by the Esc key. The parent closes the dialog by unmounting it.
  function handleDialogCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault()
    if (!submittingRef.current) onCancel()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return

    setSubmitAttempted(true)
    setSubmitError(null)

    if (hasScheduleItemErrors(allErrors)) {
      const firstInvalid = FIELD_ORDER.find((field) => allErrors[field])
      if (firstInvalid) document.getElementById(FIELD_IDS[firstInvalid])?.focus()
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      await onSubmit(formValuesToScheduleInput(values))
    } catch (caught) {
      setSubmitError(
        caught instanceof Error ? caught.message : 'Something went wrong. Please try again.',
      )
      submittingRef.current = false
      setIsSubmitting(false)
    }
    // On success the parent unmounts this dialog, so there is nothing to reset.
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="schedule-dialog-title"
      onCancel={handleDialogCancel}
      className="max-h-[calc(100vh-2rem)] w-[calc(100%-2rem)] max-w-lg animate-dialog-in overflow-y-auto rounded-2xl border border-champagne bg-white p-0 text-ink shadow-xl backdrop:animate-fade-in backdrop:bg-forest/50"
    >
      <form
        noValidate
        onSubmit={(event) => {
          void handleSubmit(event)
        }}
        className="p-6"
      >
        <h2 id="schedule-dialog-title" className="text-lg font-semibold text-ink">
          {heading}
        </h2>
        <p className="mt-1 text-sm text-muted-dark">
          This event runs {formatTimeRange(eventWindow.startTime, eventWindow.endTime)}.
        </p>

        <div className="mt-5 space-y-5">
          <FormField id={FIELD_IDS.title} label="Title" error={errors.title}>
            {(control) => (
              <input
                {...control}
                type="text"
                value={values.title}
                onChange={(e) => setValue('title', e.target.value)}
                onBlur={() => touch('title')}
                placeholder="Guests arrive"
                className={getControlClass(Boolean(errors.title))}
              />
            )}
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id={FIELD_IDS.startTime} label="Starts at" error={errors.startTime}>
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

            <FormField
              id={FIELD_IDS.endTime}
              label="Ends at"
              optional
              hint="Leave empty to run until the next item."
              error={errors.endTime}
            >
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

          <FormField
            id={FIELD_IDS.description}
            label="Description"
            optional
            hint="Up to 300 characters."
            error={errors.description}
          >
            {(control) => (
              <textarea
                {...control}
                rows={3}
                value={values.description}
                onChange={(e) => setValue('description', e.target.value)}
                onBlur={() => touch('description')}
                className={getControlClass(Boolean(errors.description), true)}
              />
            )}
          </FormField>
        </div>

        {submitError ? (
          <div className="mt-5">
            <Notice variant="error">{submitError}</Notice>
          </div>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isSubmitting ? 'Saving…' : submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
