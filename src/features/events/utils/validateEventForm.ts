import type { EventFormErrors, EventFormValues } from '../types/managedEvent'
import { isEventCategory } from './eventCategories'
import { toDateInputValue, toDateTime } from './eventStatus'

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
const TITLE_MIN = 3
const TITLE_MAX = 80
const DESCRIPTION_MIN = 10
const DESCRIPTION_MAX = 1000
const LOCATION_MIN = 3
const LOCATION_MAX = 120
const MAX_GUESTS_LIMIT = 100000

interface ValidateOptions {
  /** Injectable for testing. Defaults to the current time. */
  now?: Date
  /** Edit mode: skip the "not in the past" rules. */
  allowPastDate?: boolean
}

export function validateEventForm(
  values: EventFormValues,
  options: ValidateOptions = {},
): EventFormErrors {
  const { now = new Date(), allowPastDate = false } = options
  const errors: EventFormErrors = {}

  const title = values.title.trim()
  if (!title) {
    errors.title = 'Enter an event title.'
  } else if (title.length < TITLE_MIN) {
    errors.title = `Title must be at least ${TITLE_MIN} characters.`
  } else if (title.length > TITLE_MAX) {
    errors.title = `Title must be ${TITLE_MAX} characters or fewer.`
  }

  const description = values.description.trim()
  if (!description) {
    errors.description = 'Add a short description of the event.'
  } else if (description.length < DESCRIPTION_MIN) {
    errors.description = `Description must be at least ${DESCRIPTION_MIN} characters.`
  } else if (description.length > DESCRIPTION_MAX) {
    errors.description = `Description must be ${DESCRIPTION_MAX} characters or fewer.`
  }

  if (!values.category) {
    errors.category = 'Choose a category.'
  } else if (!isEventCategory(values.category)) {
    errors.category = 'Choose a valid category.'
  }

  if (!values.date) {
    errors.date = 'Choose the event date.'
  } else if (toDateTime(values.date, '00:00') === null) {
    errors.date = 'Enter a valid date.'
  } else if (!allowPastDate && values.date < toDateInputValue(now)) {
    errors.date = 'The event date must not be in the past.'
  }

  if (!values.startTime) {
    errors.startTime = 'Choose a start time.'
  } else if (!TIME_PATTERN.test(values.startTime)) {
    errors.startTime = 'Enter a valid start time.'
  }

  if (!values.endTime) {
    errors.endTime = 'Choose an end time.'
  } else if (!TIME_PATTERN.test(values.endTime)) {
    errors.endTime = 'Enter a valid end time.'
  }

  // "HH:mm" strings compare correctly as text, so no Date parsing is needed here.
  if (!errors.startTime && !errors.endTime && values.endTime <= values.startTime) {
    errors.endTime = 'End time must be after the start time.'
  }

  if (!allowPastDate && !errors.date && !errors.startTime) {
    const start = toDateTime(values.date, values.startTime)
    if (start && start < now) {
      errors.startTime = 'This start time has already passed today.'
    }
  }

  const location = values.location.trim()
  if (!location) {
    errors.location = 'Enter the event location.'
  } else if (location.length < LOCATION_MIN) {
    errors.location = `Location must be at least ${LOCATION_MIN} characters.`
  } else if (location.length > LOCATION_MAX) {
    errors.location = `Location must be ${LOCATION_MAX} characters or fewer.`
  }

  const guests = values.maxGuests.trim()
  if (!guests) {
    errors.maxGuests = 'Enter the maximum number of guests.'
  } else if (!/^\d+$/.test(guests)) {
    errors.maxGuests = 'Use a whole number, for example 150.'
  } else {
    const count = Number(guests)
    if (count < 1) {
      errors.maxGuests = 'At least 1 guest is required.'
    } else if (count > MAX_GUESTS_LIMIT) {
      errors.maxGuests = `Maximum is ${MAX_GUESTS_LIMIT.toLocaleString('en-US')} guests.`
    }
  }

  return errors
}

export function hasErrors(errors: EventFormErrors): boolean {
  return Object.keys(errors).length > 0
}