import type { InvitationData, InvitationField } from './types'

/** Shown in the gallery and in previews, so people see a finished invitation. */
export const sampleData: InvitationData = {
  bride: 'Sara',
  groom: 'Ahmed',
  name: 'Yara',
  age: '10',
  faculty: 'Faculty of Engineering',
  year: '2027',
  eventName: 'Annual Tech Summit',
  organizer: 'Velora Events',
  agenda: '9:00 Registration · 10:00 Keynote · 12:00 Workshops',
  date: '12 June 2027',
  time: '7:00 PM',
  venue: 'Alexandria, Egypt',
  message: 'We would love to celebrate with you',
  photo: '',
  color: '#b5446e',
}

export const emptyData: InvitationData = {
  bride: '',
  groom: '',
  name: '',
  age: '',
  faculty: '',
  year: '',
  eventName: '',
  organizer: '',
  agenda: '',
  date: '',
  time: '',
  venue: '',
  message: '',
  photo: '',
  color: '',
}

type FieldKind = 'text' | 'textarea' | 'color' | 'photo'

export const fieldConfig: Record<InvitationField, { label: string; kind: FieldKind; max?: number; placeholder?: string }> = {
  bride: { label: 'Bride’s name', kind: 'text', max: 40 },
  groom: { label: 'Groom’s name', kind: 'text', max: 40 },
  name: { label: 'Name', kind: 'text', max: 40 },
  age: { label: 'Age', kind: 'text', max: 3 },
  faculty: { label: 'Faculty / major', kind: 'text', max: 60 },
  year: { label: 'Graduation year', kind: 'text', max: 4 },
  eventName: { label: 'Event name', kind: 'text', max: 60 },
  organizer: { label: 'Hosted by', kind: 'text', max: 50 },
  agenda: { label: 'Agenda', kind: 'textarea', max: 200 },
  date: { label: 'Date', kind: 'text', max: 40, placeholder: 'e.g. 12 June 2027' },
  time: { label: 'Time', kind: 'text', max: 40, placeholder: 'e.g. 7:00 PM' },
  venue: { label: 'Venue', kind: 'text', max: 80 },
  message: { label: 'Message to guests', kind: 'textarea', max: 160 },
  photo: { label: 'Photo', kind: 'photo' },
  color: { label: 'Main color', kind: 'color' },
}

export const COLOR_PRESETS = ['#b5446e', '#8b4555', '#263b35', '#c5a46d', '#1e3a8a', '#0f766e', '#6d28d9', '#d9a38f']
