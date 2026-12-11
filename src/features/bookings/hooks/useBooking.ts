import { useCallback, useEffect, useState } from 'react'
import { getBookingById } from '../../../services/bookings.service'
import type { Booking } from '../../../types/booking'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; booking: Booking }

export function useBooking(userId: string | undefined, bookingId: string | undefined) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (!userId || !bookingId) {
      setState({ status: 'not-found' })
      return
    }
    let cancelled = false
    setState({ status: 'loading' })
    getBookingById(userId, bookingId)
      .then((booking) => {
        if (!cancelled) setState(booking ? { status: 'ready', booking } : { status: 'not-found' })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [userId, bookingId, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])
  const setBooking = useCallback((booking: Booking) => setState({ status: 'ready', booking }), [])

  return { state, reload, setBooking }
}
