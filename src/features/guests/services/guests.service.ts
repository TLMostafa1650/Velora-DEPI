import { createEventStore, isRecord } from '../../../lib/eventStore'
import { StorageError } from '../../../lib/storage'
import type { Guest, GuestInput, RsvpStatus } from '../../../types/guest'

const KEY = 'velora:guests'
const LEGACY_KEY = 'velora-rsvp-responses'

const STATUSES: RsvpStatus[] = ['pending', 'accepted', 'declined']

function isGuest(value: unknown): value is Guest {
  if (!isRecord(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.eventId === 'string' &&
    typeof value.name === 'string' &&
    typeof value.email === 'string' &&
    typeof value.phone === 'string' &&
    typeof value.status === 'string' &&
    (STATUSES as string[]).includes(value.status) &&
    typeof value.createdAt === 'string'
  )
}

const store = createEventStore<Guest>(KEY, isGuest)

/** Brings RSVPs saved by the first version of the invitation page into the new guest list. */
function migrateLegacy(): void {
  try {
    if (window.localStorage.getItem(KEY) !== null) return
    const raw = window.localStorage.getItem(LEGACY_KEY)
    if (!raw) return
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      const guests: Guest[] = parsed.flatMap((item): Guest[] => {
        if (!isRecord(item) || typeof item.eventId !== 'string' || typeof item.name !== 'string') return []
        const when = typeof item.submittedAt === 'string' ? item.submittedAt : new Date().toISOString()
        return [
          {
            id: typeof item.id === 'string' ? item.id : store.newId('guest'),
            eventId: item.eventId,
            name: item.name,
            email: '',
            phone: '',
            status: item.status === 'Confirmed' ? 'accepted' : 'declined',
            source: 'rsvp',
            createdAt: when,
            respondedAt: when,
          },
        ]
      })
      store.writeAll(guests)
    }
    window.localStorage.removeItem(LEGACY_KEY)
  } catch {
    /* nothing to migrate */
  }
}

const normalize = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase()

export function listGuests(eventId: string): Guest[] {
  migrateLegacy()
  return store.list(eventId).sort((a, b) => a.name.localeCompare(b.name))
}

export function getGuest(eventId: string, guestId: string): Guest | undefined {
  return listGuests(eventId).find((guest) => guest.id === guestId)
}

export function findDuplicate(eventId: string, name: string, ignoreId?: string): Guest | undefined {
  return listGuests(eventId).find((guest) => guest.id !== ignoreId && normalize(guest.name) === normalize(name))
}

export function addGuest(eventId: string, input: GuestInput): Guest {
  const guest: Guest = {
    id: store.newId('guest'),
    eventId,
    name: input.name.trim().replace(/\s+/g, ' '),
    email: input.email.trim(),
    phone: input.phone.trim(),
    status: input.status,
    source: 'host',
    createdAt: new Date().toISOString(),
    respondedAt: input.status === 'pending' ? undefined : new Date().toISOString(),
  }
  migrateLegacy()
  store.add(guest)
  return guest
}

export function updateGuest(guestId: string, input: GuestInput): Guest {
  return store.update(guestId, (guest) => ({
    ...guest,
    name: input.name.trim().replace(/\s+/g, ' '),
    email: input.email.trim(),
    phone: input.phone.trim(),
    status: input.status,
    respondedAt: input.status === guest.status ? guest.respondedAt : input.status === 'pending' ? undefined : new Date().toISOString(),
  }))
}

export function setGuestStatus(guestId: string, status: RsvpStatus): Guest {
  return store.update(guestId, (guest) => ({
    ...guest,
    status,
    respondedAt: status === 'pending' ? undefined : new Date().toISOString(),
  }))
}

export function deleteGuest(guestId: string): void {
  store.remove(guestId)
}

export function deleteGuestsForEvent(eventId: string): void {
  store.removeForEvent(eventId)
}

/**
 * Records an RSVP from the public invitation. A personal link (guestId) updates that guest;
 * otherwise the same name answering again updates its earlier answer instead of duplicating it.
 */
export function submitRsvp(
  eventId: string,
  name: string,
  status: Exclude<RsvpStatus, 'pending'>,
  guestId?: string | null,
): Guest {
  const cleanName = name.trim().replace(/\s+/g, ' ')
  if (!cleanName) throw new StorageError('Please enter your name.')
  migrateLegacy()

  const existing =
    (guestId ? getGuest(eventId, guestId) : undefined) ?? findDuplicate(eventId, cleanName)
  const now = new Date().toISOString()

  if (existing) {
    return store.update(existing.id, (guest) => ({ ...guest, status, respondedAt: now }))
  }

  const guest: Guest = {
    id: store.newId('guest'),
    eventId,
    name: cleanName,
    email: '',
    phone: '',
    status,
    source: 'rsvp',
    createdAt: now,
    respondedAt: now,
  }
  store.add(guest)
  return guest
}

export interface GuestStats {
  total: number
  accepted: number
  declined: number
  pending: number
  responded: number
  responseRate: number
}

export function getGuestStats(guests: Guest[]): GuestStats {
  const accepted = guests.filter((g) => g.status === 'accepted').length
  const declined = guests.filter((g) => g.status === 'declined').length
  const pending = guests.length - accepted - declined
  const responded = accepted + declined
  return {
    total: guests.length,
    accepted,
    declined,
    pending,
    responded,
    responseRate: guests.length ? (responded / guests.length) * 100 : 0,
  }
}

// ---- Invitation sharing ---------------------------------------------------------------------

export function invitationUrl(eventId: string, guestId?: string): string {
  const base = `${window.location.origin}/invitation/${encodeURIComponent(eventId)}`
  return guestId ? `${base}?guest=${encodeURIComponent(guestId)}` : base
}

export function whatsappUrl(message: string, phone?: string): string {
  const digits = (phone ?? '').replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}

export function mailtoUrl(subject: string, body: string, email?: string): string {
  return `mailto:${email ?? ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
