import type { ScheduleItemErrors, ScheduleItemFormValues } from '../types/schedule'
import { formatTime } from './eventFormat'

export const MAX_SCHEDULE_ITEMS = 30

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const TITLE_MIN = 2
const TITLE_MAX = 80
const DESCRIPTION_MAX = 300

interface EventWindow {
  startTime: string
  endTime: string
}

export function validateScheduleItem(
  values: ScheduleItemFormValues,
  eventWindow: EventWindow,
): ScheduleItemErrors {
  const errors: ScheduleItemErrors = {}

  const title = values.title.trim()
  if (!title) {
    errors.title = 'Enter a title for this item.'
  } else if (title.length < TITLE_MIN) {
    errors.title = `Title must be at least ${TITLE_MIN} characters.`
  } else if (title.length > TITLE_MAX) {
    errors.title = `Title must be ${TITLE_MAX} characters or fewer.`
  }

  // "HH:mm" strings compare correctly as text, so no Date parsing is needed.
  if (!values.startTime) {
    errors.startTime = 'Choose a start time.'
  } else if (!TIME_PATTERN.test(values.startTime)) {
    errors.startTime = 'Enter a valid start time.'
  } else if (values.startTime < eventWindow.startTime || values.startTime > eventWindow.endTime) {
    errors.startTime = `Start time must be between ${formatTime(eventWindow.startTime)} and ${formatTime(eventWindow.endTime)}.`
  }

  // The end time is optional: an item without one runs until the next item starts.
  if (values.endTime) {
    if (!TIME_PATTERN.test(values.endTime)) {
      errors.endTime = 'Enter a valid end time.'
    } else if (values.endTime > eventWindow.endTime) {
      errors.endTime = `End time must be ${formatTime(eventWindow.endTime)} or earlier.`
    } else if (!errors.startTime && values.endTime <= values.startTime) {
      errors.endTime = 'End time must be after the start time.'
    }
  }

  if (values.description.trim().length > DESCRIPTION_MAX) {
    errors.description = `Description must be ${DESCRIPTION_MAX} characters or fewer.`
  }

  return errors
}

export function hasScheduleItemErrors(errors: ScheduleItemErrors): boolean {
  return Object.keys(errors).length > 0
}