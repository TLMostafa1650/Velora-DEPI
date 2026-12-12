import { useEffect, useState } from 'react'
import { getUnavailableDates } from '../../../services/bookings.service'
import { getMyEvents } from '../../events/services/myEvents.service'
import type { ManagedEvent } from '../../events/types/managedEvent'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; unavailableDates: string[]; events: ManagedEvent[] }

/** Loads what the booking form needs besides the provider: taken dates and the user's events. */
export function useBookingFormData(providerId: string | undefined) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (!providerId) return
    let cancelled = false
    setState({ status: 'loading' })
    Promise.all([
      getUnavailableDates(providerId),
      // The event link is optional, so a failure here must not block the form.
      getMyEvents().catch(() => [] as ManagedEvent[]),
    ])
      .then(([unavailableDates, events]) => {
        if (!cancelled) setState({ status: 'ready', unavailableDates, events })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [providerId, reloadToken])

  return { state, reload: () => setReloadToken((token) => token + 1) }
}
