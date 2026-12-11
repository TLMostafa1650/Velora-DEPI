import type { ScheduleItem, ScheduleItemFormValues, ScheduleItemInput } from '../types/schedule'

export const EMPTY_SCHEDULE_FORM_VALUES: ScheduleItemFormValues = {
  title: '',
  startTime: '',
  endTime: '',
  description: '',
}

/** Edit mode: turns a saved item into form state. */
export function scheduleItemToFormValues(item: ScheduleItem): ScheduleItemFormValues {
  return {
    title: item.title,
    startTime: item.startTime,
    endTime: item.endTime,
    description: item.description,
  }
}

/** Turns validated form state into the item the service stores. */
export function formValuesToScheduleInput(values: ScheduleItemFormValues): ScheduleItemInput {
  return {
    title: values.title.trim(),
    startTime: values.startTime,
    endTime: values.endTime,
    description: values.description.trim(),
  }
}