import { formatDate } from '../../../lib/date'
import type { ManagedEvent } from '../../events/types/managedEvent'
import { formatTime, formatTimeRange } from '../../events/utils/eventFormat'
import { emptyData } from '../constants'
import type { InvitationData, TemplateDefinition } from '../types'

const DEFAULT_MESSAGE = 'We would love to celebrate with you'

/** Builds the starting invitation text from what the person already entered for the event. */
export function prefillFromEvent(event: ManagedEvent, template: TemplateDefinition): InvitationData {
  const agenda = [...(event.schedule ?? [])]
    .sort((a, b) => a.startTime.localeCompare(b.startTime))
    .map((item) => `${formatTime(item.startTime)} ${item.title}`)
    .join(' · ')

  return {
    ...emptyData,
    eventName: event.title,
    date: formatDate(event.date),
    year: event.date.slice(0, 4),
    time: formatTimeRange(event.startTime, event.endTime),
    venue: event.location,
    agenda,
    message: DEFAULT_MESSAGE,
    color: template.defaultColor,
  }
}

/** Keeps the person's text when they switch templates; swaps the color only if they never changed it. */
export function switchTemplateData(data: InvitationData, from: TemplateDefinition, to: TemplateDefinition): InvitationData {
  const keepsColor = data.color && data.color.toLowerCase() !== from.defaultColor.toLowerCase()
  return { ...data, color: keepsColor ? data.color : to.defaultColor }
}

export function missingFields(data: InvitationData, template: TemplateDefinition) {
  return template.required.filter((field) => !data[field].trim())
}
