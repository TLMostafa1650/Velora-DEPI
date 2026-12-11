import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createBookingValidator, emptyBookingValues, isValidPhone } from '../features/bookings/utils/bookingForm'
import type { BookingFormValues } from '../features/bookings/utils/bookingForm'

const venue = { category: 'venue' as const, capacity: 120 }
const valid: BookingFormValues = {
  ...emptyBookingValues('+20 100 123 4567'),
  eventType: 'wedding',
  date: '2027-03-01',
  guestCount: '80',
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 11, 10))
})
afterEach(() => vi.useRealTimers())

describe('booking validation', () => {
  const validate = createBookingValidator({ provider: venue, unavailableDates: ['2027-06-18'] })

  it('accepts a complete request', () => {
    expect(validate(valid)).toEqual({})
  })

  it('requires the essentials', () => {
    const errors = validate(emptyBookingValues())
    expect(Object.keys(errors).sort()).toEqual(['date', 'eventType', 'guestCount', 'phone'])
  })

  it('rejects past, impossible and unavailable dates', () => {
    expect(validate({ ...valid, date: '2026-12-10' }).date).toMatch(/today or later/)
    expect(validate({ ...valid, date: '2027-02-30' }).date).toMatch(/valid date/)
    expect(validate({ ...valid, date: '2027-06-18' }).date).toMatch(/not available/)
    expect(validate({ ...valid, date: '2026-12-11' }).date).toBeUndefined()
  })

  it('limits guests to the venue capacity', () => {
    expect(validate({ ...valid, guestCount: '121' }).guestCount).toMatch(/up to 120/)
    expect(validate({ ...valid, guestCount: '120' }).guestCount).toBeUndefined()
    expect(validate({ ...valid, guestCount: '0' }).guestCount).toBeDefined()
    expect(validate({ ...valid, guestCount: '2.5' }).guestCount).toBeDefined()
  })

  it('uses people and a lower limit for makeup artists', () => {
    const makeup = createBookingValidator({ provider: { category: 'makeup' }, unavailableDates: [] })
    expect(makeup({ ...valid, guestCount: '31' }).guestCount).toMatch(/people/)
    expect(makeup({ ...valid, guestCount: '6' })).toEqual({})
  })

  it('checks the phone number and message length', () => {
    expect(isValidPhone('+20 (100) 123-4567')).toBe(true)
    expect(isValidPhone('12345')).toBe(false)
    expect(isValidPhone('call me')).toBe(false)
    expect(validate({ ...valid, phone: 'abc' }).phone).toBeDefined()
    expect(validate({ ...valid, notes: 'x'.repeat(501) }).notes).toBeDefined()
  })
})
