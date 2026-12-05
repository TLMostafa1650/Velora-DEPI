import { useCallback, useEffect, useState } from 'react'
import { getMyEvents } from '../services/myEvents.service'
import type { ManagedEvent } from '../types/managedEvent'

export function useMyEvents() {
  const [events, setEvents] = useState<ManagedEvent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    // Guards against updating state after the component has unmounted.
    let cancelled = false

    getMyEvents()
      .then((data) => {
        if (!cancelled) setEvents(data)
      })
      .catch(() => {
        if (!cancelled) setError('We could not load your events.')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadToken])

  const reload = useCallback(() => {
    setIsLoading(true)
    setError(null)
    setReloadToken((token) => token + 1)
  }, [])

  return { events, isLoading, error, reload }
}