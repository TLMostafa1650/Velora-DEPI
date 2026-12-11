import { useCallback, useEffect, useState } from 'react'
import { getMyBookings } from '../../../services/bookings.service'
import type { Booking } from '../../../types/booking'

export function useMyBookings(userId: string | undefined) {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    getMyBookings(userId)
      .then((data) => {
        if (!cancelled) setBookings(data)
      })
      .catch(() => {
        if (!cancelled) setError('We could not load your bookings.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, reloadToken])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadToken((token) => token + 1)
  }, [])

  /** Replaces one booking in memory, for example after it was cancelled. */
  const replaceBooking = useCallback((updated: Booking) => {
    setBookings((current) => current.map((booking) => (booking.id === updated.id ? updated : booking)))
  }, [])

  return { bookings, isLoading, error, reload, replaceBooking }
}
