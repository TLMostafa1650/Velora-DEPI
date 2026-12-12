/**
 * MOCK BOOKINGS SERVICE — keeps booking requests in localStorage.
 *
 * Bookings of every user share one list, like a real backend, so a date that is confirmed for
 * one customer becomes unavailable for the next. A real provider would confirm or decline
 * requests from their own dashboard; here new requests stay "pending". The demo account is
 * seeded with one booking in every state.
 *
 * Replace the function bodies with API calls; the signatures can stay the same.
 */
import { mockProviders } from '../data/providers'
import { isPastDate, isValidISODate } from '../lib/date'
import { createId, delay, hasKey, readList, writeJSON } from '../lib/storage'
import type { Booking, BookingInput, BookingUpdateInput } from '../types/booking'
import { DEMO_USER_ID } from './auth.service'

const STORAGE_KEY = 'eventora.mock.bookings'
const LATENCY_MS = 400

export type BookingErrorCode =
  | 'not_found'
  | 'provider_not_found'
  | 'invalid_date'
  | 'date_unavailable'
  | 'duplicate'
  | 'invalid_status'

export class BookingError extends Error {
  readonly code: BookingErrorCode
  constructor(code: BookingErrorCode, message: string) {
    super(message)
    this.name = 'BookingError'
    this.code = code
  }
}

function isBooking(value: unknown): value is Booking {
  if (typeof value !== 'object' || value === null) return false
  const b = value as Record<string, unknown>
  return (
    typeof b['id'] === 'string' &&
    typeof b['userId'] === 'string' &&
    typeof b['providerId'] === 'string' &&
    typeof b['providerName'] === 'string' &&
    typeof b['providerCategory'] === 'string' &&
    typeof b['eventType'] === 'string' &&
    typeof b['date'] === 'string' &&
    typeof b['guestCount'] === 'number' &&
    typeof b['contactName'] === 'string' &&
    typeof b['contactPhone'] === 'string' &&
    (b['status'] === 'pending' || b['status'] === 'confirmed' || b['status'] === 'cancelled') &&
    typeof b['totalPrice'] === 'number' &&
    typeof b['createdAt'] === 'string' &&
    typeof b['updatedAt'] === 'string'
  )
}

// ---- Storage -------------------------------------------------------------------------------

function seedBookings(): Booking[] {
  const make = (
    id: string,
    providerId: string,
    packageId: string,
    status: Booking['status'],
    fields: Pick<Booking, 'date' | 'eventType' | 'guestCount' | 'createdAt'> & Partial<Booking>,
  ): Booking => {
    const provider = mockProviders.find((p) => p.id === providerId)!
    const selected = provider.packages.find((p) => p.id === packageId)!
    return {
      id,
      userId: DEMO_USER_ID,
      providerId,
      providerName: provider.name,
      providerCategory: provider.category,
      packageId,
      packageName: selected.name,
      contactName: 'Sara Hassan',
      contactPhone: '+20 100 123 4567',
      status,
      totalPrice: selected.price,
      updatedAt: fields.createdAt,
      ...fields,
    }
  }

  return [
    make('bk-1', 'lighthouse-terrace', 'lt-sunset', 'confirmed', {
      eventId: 'pe-1',
      eventTitle: 'Engagement dinner for Nour & Karim',
      eventType: 'engagement',
      date: '2027-02-12',
      guestCount: 40,
      notes: 'We would like a table by the harbour side.',
      createdAt: '2026-10-02T10:30:00.000Z',
    }),
    make('bk-2', 'palm-atrium-borg', 'pa-classic', 'pending', {
      eventId: 'pe-3',
      eventTitle: 'Garden wedding celebration',
      eventType: 'wedding',
      date: '2027-10-22',
      guestCount: 220,
      createdAt: '2026-11-20T15:10:00.000Z',
    }),
    make('bk-3', 'golden-hour-studio', 'gh-signature', 'confirmed', {
      eventId: 'pe-2',
      eventTitle: 'Mariam’s graduation party',
      eventType: 'graduation',
      date: '2027-07-03',
      guestCount: 85,
      createdAt: '2026-11-02T09:45:00.000Z',
    }),
    make('bk-4', 'yasmin-rose-studio', 'yr-engagement', 'cancelled', {
      eventId: 'pe-1',
      eventTitle: 'Engagement dinner for Nour & Karim',
      eventType: 'engagement',
      date: '2027-02-12',
      guestCount: 2,
      cancelledBy: 'customer',
      createdAt: '2026-10-05T12:00:00.000Z',
      updatedAt: '2026-10-09T08:20:00.000Z',
    }),
  ]
}

function readAll(): Booking[] {
  if (!hasKey(STORAGE_KEY)) writeJSON(STORAGE_KEY, seedBookings())
  return readList(STORAGE_KEY, isBooking)
}

function writeAll(bookings: Booking[]): void {
  writeJSON(STORAGE_KEY, bookings)
}

// ---- Helpers -------------------------------------------------------------------------------

function findProvider(providerId: string) {
  const provider = mockProviders.find((p) => p.id === providerId)
  if (!provider) throw new BookingError('provider_not_found', 'This provider is no longer available.')
  return provider
}

function takenDates(providerId: string, all: Booking[]): string[] {
  const provider = mockProviders.find((p) => p.id === providerId)
  const confirmed = all.filter((b) => b.providerId === providerId && b.status === 'confirmed').map((b) => b.date)
  return Array.from(new Set([...(provider?.unavailableDates ?? []), ...confirmed]))
}

function assertDateAllowed(providerId: string, date: string, all: Booking[], userId: string, ignoreId?: string) {
  if (!isValidISODate(date) || isPastDate(date)) {
    throw new BookingError('invalid_date', 'Choose a date that is today or later.')
  }
  if (takenDates(providerId, all).includes(date)) {
    throw new BookingError('date_unavailable', 'This provider is not available on that date. Please choose another day.')
  }
  const duplicate = all.some(
    (b) =>
      b.id !== ignoreId &&
      b.userId === userId &&
      b.providerId === providerId &&
      b.date === date &&
      b.status !== 'cancelled',
  )
  if (duplicate) {
    throw new BookingError('duplicate', 'You already have a request with this provider for that date.')
  }
}

function resolvePackage(providerId: string, packageId: string | undefined) {
  const provider = findProvider(providerId)
  if (!packageId) return { provider, selected: undefined }
  const selected = provider.packages.find((p) => p.id === packageId)
  if (!selected) throw new BookingError('provider_not_found', 'That package is no longer offered.')
  return { provider, selected }
}

function findOwn(all: Booking[], userId: string, bookingId: string): Booking {
  const booking = all.find((b) => b.id === bookingId && b.userId === userId)
  if (!booking) throw new BookingError('not_found', 'We could not find this booking.')
  return booking
}

/** A booking can change only while it is open and its date has not passed. */
export function isBookingOpen(booking: Pick<Booking, 'status' | 'date'>): boolean {
  return booking.status !== 'cancelled' && !isPastDate(booking.date)
}

// ---- Public API ----------------------------------------------------------------------------

export async function getMyBookings(userId: string): Promise<Booking[]> {
  await delay(LATENCY_MS)
  return readAll().filter((b) => b.userId === userId)
}

export async function getBookingById(userId: string, bookingId: string): Promise<Booking | undefined> {
  await delay(LATENCY_MS)
  return readAll().find((b) => b.id === bookingId && b.userId === userId)
}

/** Dates the provider cannot take: their own blocked days plus confirmed bookings. */
export async function getUnavailableDates(providerId: string): Promise<string[]> {
  await delay(150)
  return takenDates(providerId, readAll()).sort()
}

export async function createBooking(userId: string, input: BookingInput): Promise<Booking> {
  await delay(LATENCY_MS)
  const all = readAll()
  const { provider, selected } = resolvePackage(input.providerId, input.packageId)
  assertDateAllowed(provider.id, input.date, all, userId)

  const now = new Date().toISOString()
  const booking: Booking = {
    id: createId('bk'),
    userId,
    providerId: provider.id,
    providerName: provider.name,
    providerCategory: provider.category,
    eventId: input.eventId,
    eventTitle: input.eventTitle,
    eventType: input.eventType,
    date: input.date,
    guestCount: input.guestCount,
    packageId: selected?.id,
    packageName: selected?.name,
    contactName: input.contactName.trim(),
    contactPhone: input.contactPhone.trim(),
    notes: input.notes?.trim() || undefined,
    status: 'pending',
    totalPrice: selected?.price ?? provider.startingPrice,
    createdAt: now,
    updatedAt: now,
  }
  writeAll([...all, booking])
  return booking
}

export async function updateBooking(userId: string, bookingId: string, input: BookingUpdateInput): Promise<Booking> {
  await delay(LATENCY_MS)
  const all = readAll()
  const existing = findOwn(all, userId, bookingId)
  if (existing.status !== 'pending' || isPastDate(existing.date)) {
    throw new BookingError('invalid_status', 'Only pending requests can be edited.')
  }
  const { provider, selected } = resolvePackage(existing.providerId, input.packageId)
  if (input.date !== existing.date) assertDateAllowed(provider.id, input.date, all, userId, existing.id)

  const updated: Booking = {
    ...existing,
    eventId: input.eventId,
    eventTitle: input.eventTitle,
    eventType: input.eventType,
    date: input.date,
    guestCount: input.guestCount,
    packageId: selected?.id,
    packageName: selected?.name,
    contactName: input.contactName.trim(),
    contactPhone: input.contactPhone.trim(),
    notes: input.notes?.trim() || undefined,
    totalPrice: selected?.price ?? provider.startingPrice,
    updatedAt: new Date().toISOString(),
  }
  writeAll(all.map((b) => (b.id === bookingId ? updated : b)))
  return updated
}

export async function cancelBooking(userId: string, bookingId: string): Promise<Booking> {
  await delay(LATENCY_MS)
  const all = readAll()
  const existing = findOwn(all, userId, bookingId)
  if (!isBookingOpen(existing)) {
    throw new BookingError('invalid_status', 'This booking can no longer be cancelled.')
  }
  const cancelled: Booking = {
    ...existing,
    status: 'cancelled',
    cancelledBy: 'customer',
    updatedAt: new Date().toISOString(),
  }
  writeAll(all.map((b) => (b.id === bookingId ? cancelled : b)))
  return cancelled
}
