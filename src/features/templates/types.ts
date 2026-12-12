import type { ComponentType } from 'react'
import type { EventCategory } from '../../types/event'

/**
 * Everything a person can fill in for an invitation, across all event types.
 * Every template reads the same keys, so switching templates keeps what was typed.
 * Each template lists the fields it uses in the registry, and the editor only asks for those.
 */
export interface InvitationData {
  // wedding and engagement
  bride: string
  groom: string
  // birthday, graduation and baby shower
  name: string
  age: string
  faculty: string
  year: string
  // corporate
  eventName: string
  organizer: string
  agenda: string
  // shared by all
  date: string
  time: string
  venue: string
  message: string
  /** Image as a data URL, empty when none. */
  photo: string
  /** Main accent color, e.g. "#b5446e". */
  color: string
}

export type InvitationField = keyof InvitationData

export interface TemplateDefinition {
  id: string
  name: string
  eventType: EventCategory
  description: string
  /** Accent color the template looks best with. */
  defaultColor: string
  component: ComponentType<{ data: InvitationData }>
  /** Fields shown in the editor for this template, in order. */
  fields: InvitationField[]
  /** Fields that must be filled in before the design can be saved. */
  required: InvitationField[]
}

/** A saved design for one event. */
export interface InvitationDesign {
  eventId: string
  templateId: string
  data: InvitationData
  updatedAt: string
}
