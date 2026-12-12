import type { EventCategory } from '../../../types/event'

// Record<EventCategory, string> forces a label for every shared category.
export const CATEGORY_LABELS: Record<EventCategory, string> = {
  wedding: 'Wedding',
  birthday: 'Birthday',
  graduation: 'Graduation',
  engagement: 'Engagement',
  corporate: 'Corporate',
  'baby-shower': 'Baby shower',
}

export const EVENT_CATEGORIES = Object.keys(CATEGORY_LABELS) as EventCategory[]

export function isEventCategory(value: string): value is EventCategory {
  return EVENT_CATEGORIES.includes(value as EventCategory)
}