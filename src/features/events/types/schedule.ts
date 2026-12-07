/** One entry in an event's agenda. Times are "HH:mm" on the event's date. */
export interface ScheduleItem {
  id: string
  startTime: string
  /** An empty string means "no end time". */
  endTime: string
  title: string
  /** An empty string means "no description". */
  description: string
}

/** What the user can set. The service adds the id. */
export type ScheduleItemInput = Omit<ScheduleItem, 'id'>

/** Raw form state: every value is a string because that is what inputs produce. */
export interface ScheduleItemFormValues {
  title: string
  startTime: string
  endTime: string
  description: string
}

export type ScheduleItemFormField = keyof ScheduleItemFormValues

export type ScheduleItemErrors = Partial<Record<ScheduleItemFormField, string>>

/** Derived from the clock, never stored. */
export type ScheduleItemState = 'upcoming' | 'current' | 'done'