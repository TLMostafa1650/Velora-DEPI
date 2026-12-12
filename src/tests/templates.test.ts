import { describe, expect, it } from 'vitest'
import { EVENT_CATEGORIES } from '../features/events/utils/eventCategories'
import { fieldConfig } from '../features/templates/constants'
import { defaultTemplateFor, getTemplate, templates, templatesFor } from '../features/templates/registry'
import { deleteDesign, getDesign, saveDesign } from '../features/templates/services/invitationDesign.service'
import { missingFields, prefillFromEvent, switchTemplateData } from '../features/templates/utils/prefill'
import type { ManagedEvent } from '../features/events/types/managedEvent'

const event: ManagedEvent = {
  id: 'ev-1', ownerId: 'u', title: 'Nour & Karim', description: '', category: 'wedding', date: '2027-06-20',
  startTime: '18:00', endTime: '23:00', location: 'Alexandria', coverImage: '', maxGuests: 100,
  createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z',
  schedule: [
    { id: 's2', startTime: '20:00', endTime: '', title: 'Dinner', description: '' },
    { id: 's1', startTime: '18:30', endTime: '', title: 'Welcome', description: '' },
  ],
}

describe('template registry', () => {
  it('has unique ids and only known, required-in-fields rules', () => {
    expect(new Set(templates.map((t) => t.id)).size).toBe(templates.length)
    for (const template of templates) {
      for (const field of template.fields) expect(fieldConfig[field]).toBeDefined()
      for (const field of template.required) expect(template.fields).toContain(field)
      expect(template.fields).toContain('date')
    }
  })

  it('offers a template for every event category', () => {
    for (const category of EVENT_CATEGORIES) {
      expect(templatesFor(category).length).toBeGreaterThan(0)
      expect(defaultTemplateFor(category).eventType).toBe(category)
    }
  })

  it('looks templates up safely', () => {
    expect(getTemplate('wedding-classic')?.eventType).toBe('wedding')
    expect(getTemplate('nope')).toBeUndefined()
    expect(getTemplate(null)).toBeUndefined()
  })
})

describe('prefill and switching', () => {
  it('fills the invitation from the event, including the schedule as an agenda', () => {
    const data = prefillFromEvent(event, getTemplate('corporate-clean')!)
    expect(data).toMatchObject({ eventName: 'Nour & Karim', venue: 'Alexandria', year: '2027', color: '#0f766e' })
    expect(data.date).toContain('2027')
    expect(data.agenda.indexOf('Welcome')).toBeLessThan(data.agenda.indexOf('Dinner'))
  })

  it('keeps typed text when switching, and the color only if the person changed it', () => {
    const wedding = getTemplate('wedding-classic')!
    const birthday = getTemplate('birthday-party')!
    const data = { ...prefillFromEvent(event, wedding), bride: 'Nour' }
    expect(switchTemplateData(data, wedding, birthday)).toMatchObject({ bride: 'Nour', color: birthday.defaultColor })
    expect(switchTemplateData({ ...data, color: '#123456' }, wedding, birthday).color).toBe('#123456')
  })

  it('reports required fields that are still empty', () => {
    const wedding = getTemplate('wedding-classic')!
    const data = prefillFromEvent(event, wedding)
    expect(missingFields(data, wedding)).toEqual(['bride', 'groom'])
    expect(missingFields({ ...data, bride: 'A', groom: 'B' }, wedding)).toEqual([])
  })
})

describe('invitation design service', () => {
  const wedding = getTemplate('wedding-classic')!

  it('saves, reads and deletes a design per event', () => {
    const data = { ...prefillFromEvent(event, wedding), bride: 'Nour', groom: 'Karim' }
    saveDesign('ev-1', wedding.id, data)
    expect(getDesign('ev-1')).toMatchObject({ templateId: wedding.id, data: { bride: 'Nour' } })
    expect(getDesign('ev-2')).toBeUndefined()
    deleteDesign('ev-1')
    expect(getDesign('ev-1')).toBeUndefined()
  })

  it('ignores damaged or unknown saves', () => {
    window.localStorage.setItem('velora:invitation-designs', '{oops')
    expect(getDesign('ev-1')).toBeUndefined()
    window.localStorage.setItem('velora:invitation-designs', JSON.stringify({ 'ev-1': { templateId: 'gone', data: {} } }))
    expect(getDesign('ev-1')).toBeUndefined()
  })

  it('fills missing fields of an older save', () => {
    window.localStorage.setItem('velora:invitation-designs', JSON.stringify({ 'ev-1': { templateId: wedding.id, data: { bride: 'Nour' } } }))
    expect(getDesign('ev-1')?.data).toMatchObject({ bride: 'Nour', groom: '', color: '' })
  })
})
