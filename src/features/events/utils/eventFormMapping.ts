import type { EventFormValues, EventInput, ManagedEvent } from '../types/managedEvent'
import { isEventCategory } from './eventCategories'

export const EMPTY_FORM_VALUES: EventFormValues = {
  title: '',
  description: '',
  category: '',
  date: '',
  startTime: '',
  endTime: '',
  location: '',
  coverImage: '',
  maxGuests: '',
}

/** Edit mode: turns a saved event into form state (numbers become strings). */
export function eventToFormValues(event: ManagedEvent): EventFormValues {
  return {
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    location: event.location,
    coverImage: event.coverImage,
    maxGuests: String(event.maxGuests),
  }
}

/**
 * Turns validated form state into a typed EventInput.
 * Returns null if the category is missing: validation should already have caught it.
 */
export function formValuesToEventInput(values: EventFormValues): EventInput | null {
  const category = values.category
  if (!isEventCategory(category)) return null

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    category,
    date: values.date,
    startTime: values.startTime,
    endTime: values.endTime,
    location: values.location.trim(),
    coverImage: values.coverImage,
    maxGuests: Number(values.maxGuests.trim()),
  }
}