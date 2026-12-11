import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEMO_USER_ID } from '../services/auth.service'
import {
  BookingError,
  cancelBooking,
  createBooking,
  getMyBookings,
  getUnavailableDates,
  updateBooking,
} from '../services/bookings.service'
import { addFavorite, FavoriteError, getFavorites, removeFavorite } from '../services/favorites.service'
import type { BookingInput } from '../types/booking'

vi.mock('../lib/storage', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/storage')>()),
  delay: () => Promise.resolve(),
}))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 10))
})
afterEach(() => vi.useRealTimers())

const input = (overrides: Partial<BookingInput> = {}): BookingInput => ({
  providerId: 'golden-hour-studio',
  eventType: 'wedding',
  date: '2027-03-01',
  guestCount: 120,
  contactName: 'Test User',
  contactPhone: '+20 100 000 0000',
  ...overrides,
})

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise
  } catch (error) {
    return error instanceof BookingError ? error.code : 'other'
  }
  return 'none'
}

describe('bookings service', () => {
  it('seeds the demo account with one booking in every state, and nobody else', async () => {
    const demo = await getMyBookings(DEMO_USER_ID)
    expect(demo.map((b) => b.status).sort()).toEqual(['cancelled', 'confirmed', 'confirmed', 'pending'])
    expect(await getMyBookings('someone-else')).toEqual([])
  })

  it('creates a pending request priced from the package', async () => {
    const booking = await createBooking('u1', input({ packageId: 'gh-signature' }))
    expect(booking).toMatchObject({ status: 'pending', totalPrice: 15000, packageName: 'Signature Coverage', providerName: 'Golden Hour Studio' })
    expect(await getMyBookings('u1')).toHaveLength(1)
  })

  it('falls back to the starting price when no package is chosen', async () => {
    expect((await createBooking('u1', input())).totalPrice).toBe(8500)
  })

  it('rejects past dates, unknown providers and unknown packages', async () => {
    expect(await codeOf(createBooking('u1', input({ date: '2026-12-01' })))).toBe('invalid_date')
    expect(await codeOf(createBooking('u1', input({ providerId: 'nope' })))).toBe('provider_not_found')
    expect(await codeOf(createBooking('u1', input({ packageId: 'nope' })))).toBe('provider_not_found')
  })

  it('blocks dates the provider marked as taken and dates with a confirmed booking', async () => {
    expect(await codeOf(createBooking('u1', input({ date: '2027-06-11' })))).toBe('date_unavailable')
    // The demo account has a confirmed booking with this provider on 2027-07-03.
    expect(await getUnavailableDates('golden-hour-studio')).toContain('2027-07-03')
    expect(await codeOf(createBooking('u1', input({ date: '2027-07-03' })))).toBe('date_unavailable')
  })

  it('prevents a duplicate open request for the same provider and day', async () => {
    await createBooking('u1', input())
    expect(await codeOf(createBooking('u1', input()))).toBe('duplicate')
    // Another customer may still ask, since nothing is confirmed.
    expect(await codeOf(createBooking('u2', input()))).toBe('none')
  })

  it('lets a pending request be edited, but not by someone else', async () => {
    const booking = await createBooking('u1', input())
    const { providerId: _providerId, ...changes } = input({ date: '2027-04-01', guestCount: 90, packageId: 'gh-cinematic', notes: '  Evening start  ' })
    void _providerId
    const updated = await updateBooking('u1', booking.id, changes)
    expect(updated).toMatchObject({ date: '2027-04-01', guestCount: 90, totalPrice: 26000, notes: 'Evening start', status: 'pending' })
    expect(await codeOf(updateBooking('u2', booking.id, changes))).toBe('not_found')
  })

  it('cancels open bookings once and refuses to cancel again', async () => {
    const booking = await createBooking('u1', input())
    const cancelled = await cancelBooking('u1', booking.id)
    expect(cancelled).toMatchObject({ status: 'cancelled', cancelledBy: 'customer' })
    expect(await codeOf(cancelBooking('u1', booking.id))).toBe('invalid_status')
    expect(await codeOf(updateBooking('u1', booking.id, input()))).toBe('invalid_status')
    // The day is free again, so the same request can be sent anew.
    expect(await codeOf(createBooking('u1', input()))).toBe('none')
  })

  it('survives damaged storage', async () => {
    window.localStorage.setItem('eventora.mock.bookings', '{not json')
    expect(await getMyBookings(DEMO_USER_ID)).toEqual([])
    window.localStorage.setItem('eventora.mock.bookings', JSON.stringify([{ id: 1 }, 'x']))
    expect(await getMyBookings(DEMO_USER_ID)).toEqual([])
  })
})

describe('favorites service', () => {
  it('saves newest first, ignores repeats and removes', async () => {
    await addFavorite('u1', 'glow-by-dina')
    await addFavorite('u1', 'petal-and-pearl')
    await addFavorite('u1', 'glow-by-dina')
    expect((await getFavorites('u1')).map((f) => f.providerId)).toEqual(['petal-and-pearl', 'glow-by-dina'])
    await removeFavorite('u1', 'glow-by-dina')
    expect((await getFavorites('u1')).map((f) => f.providerId)).toEqual(['petal-and-pearl'])
  })

  it('keeps each user separate and rejects unknown providers', async () => {
    await addFavorite('u1', 'glow-by-dina')
    expect(await getFavorites('u2')).toEqual([])
    await expect(addFavorite('u1', 'nope')).rejects.toBeInstanceOf(FavoriteError)
  })
})
