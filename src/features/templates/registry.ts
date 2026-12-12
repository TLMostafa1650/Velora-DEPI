import type { EventCategory } from '../../types/event'
import BabyShowerTemplate from './designs/BabyShowerTemplate'
import BirthdayTemplate from './designs/BirthdayTemplate'
import CorporateTemplate from './designs/CorporateTemplate'
import EngagementTemplate from './designs/EngagementTemplate'
import GraduationTemplate from './designs/GraduationTemplate'
import WeddingTemplate from './designs/WeddingTemplate'
import type { TemplateDefinition } from './types'

/**
 * The one place that knows which templates exist.
 * To add a template: build its component in `designs/`, then add one entry here.
 */
export const templates: TemplateDefinition[] = [
  {
    id: 'wedding-classic',
    name: 'Classic wedding',
    eventType: 'wedding',
    description: 'A timeless framed card with a round couple portrait.',
    defaultColor: '#b5446e',
    component: WeddingTemplate,
    fields: ['bride', 'groom', 'date', 'time', 'venue', 'message', 'photo', 'color'],
    required: ['bride', 'groom', 'date', 'venue'],
  },
  {
    id: 'engagement-classic',
    name: 'Engagement rings',
    eventType: 'engagement',
    description: 'Interlocked rings and an elegant script for the happy news.',
    defaultColor: '#b5446e',
    component: EngagementTemplate,
    fields: ['bride', 'groom', 'date', 'time', 'venue', 'message', 'photo', 'color'],
    required: ['bride', 'groom', 'date', 'venue'],
  },
  {
    id: 'birthday-party',
    name: 'Birthday polaroid',
    eventType: 'birthday',
    description: 'A playful taped polaroid for the birthday star.',
    defaultColor: '#8a5a3c',
    component: BirthdayTemplate,
    fields: ['name', 'age', 'date', 'time', 'venue', 'message', 'photo', 'color'],
    required: ['name', 'date', 'venue'],
  },
  {
    id: 'graduation-day',
    name: 'Graduation day',
    eventType: 'graduation',
    description: 'A proud banner with faculty and class year.',
    defaultColor: '#1e3a8a',
    component: GraduationTemplate,
    fields: ['name', 'faculty', 'year', 'date', 'time', 'venue', 'message', 'photo', 'color'],
    required: ['name', 'date', 'venue'],
  },
  {
    id: 'corporate-clean',
    name: 'Corporate clean',
    eventType: 'corporate',
    description: 'A crisp card with an agenda for conferences and launches.',
    defaultColor: '#0f766e',
    component: CorporateTemplate,
    fields: ['eventName', 'organizer', 'date', 'time', 'venue', 'agenda', 'message', 'color'],
    required: ['eventName', 'date', 'venue'],
  },
  {
    id: 'baby-shower-rainbow',
    name: 'Baby shower rainbow',
    eventType: 'baby-shower',
    description: 'A soft pastel rainbow to welcome the little one.',
    defaultColor: '#d9a38f',
    component: BabyShowerTemplate,
    fields: ['name', 'organizer', 'date', 'time', 'venue', 'message', 'photo', 'color'],
    required: ['name', 'date', 'venue'],
  },
]

export const getTemplate = (id?: string | null): TemplateDefinition | undefined =>
  templates.find((template) => template.id === id)

export const templatesFor = (category: EventCategory): TemplateDefinition[] =>
  templates.filter((template) => template.eventType === category)

/** The template that fits an event's category, used when none was chosen yet. */
export const defaultTemplateFor = (category: EventCategory): TemplateDefinition =>
  templatesFor(category)[0] ?? templates[0]
