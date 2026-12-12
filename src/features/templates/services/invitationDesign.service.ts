import { writeJSON } from '../../../lib/storage'
import { isRecord } from '../../../lib/eventStore'
import { getTemplate } from '../registry'
import { emptyData } from '../constants'
import type { InvitationData, InvitationDesign } from '../types'

// Mock backend: one design per event in localStorage. Replace the bodies with API calls.
const KEY = 'velora:invitation-designs'

function readAll(): Record<string, InvitationDesign> {
  try {
    const raw = window.localStorage.getItem(KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (!isRecord(parsed)) return {}
    const result: Record<string, InvitationDesign> = {}
    for (const [eventId, value] of Object.entries(parsed)) {
      if (!isRecord(value) || typeof value.templateId !== 'string' || !getTemplate(value.templateId) || !isRecord(value.data)) continue
      // Unknown or missing keys fall back to empty so an old save never breaks a newer template.
      const data = { ...emptyData } as Record<string, string>
      for (const key of Object.keys(emptyData)) {
        const field = value.data[key]
        if (typeof field === 'string') data[key] = field
      }
      result[eventId] = {
        eventId,
        templateId: value.templateId,
        data: data as unknown as InvitationData,
        updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : new Date(0).toISOString(),
      }
    }
    return result
  } catch {
    return {}
  }
}

export const getDesign = (eventId: string): InvitationDesign | undefined => readAll()[eventId]

export function saveDesign(eventId: string, templateId: string, data: InvitationData): InvitationDesign {
  const design: InvitationDesign = { eventId, templateId, data, updatedAt: new Date().toISOString() }
  writeJSON(KEY, { ...readAll(), [eventId]: design })
  return design
}

export function deleteDesign(eventId: string): void {
  const all = readAll()
  delete all[eventId]
  writeJSON(KEY, all)
}
