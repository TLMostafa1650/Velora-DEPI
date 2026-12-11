import { useEffect, useState } from 'react'
import { getMyEventById } from '../services/myEvents.service'
import type { ManagedEvent } from '../types/managedEvent'

export type MyEventState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'ready'; event: ManagedEvent }

interface LoadedResult {
  id: string
  event: ManagedEvent | undefined
  failed: boolean
}

export function useMyEvent(id: string | undefined): MyEventState {
  const [loaded, setLoaded] = useState<LoadedResult | null>(null)

  useEffect(() => {
    let cancelled = false
    const targetId = id

    if (targetId) {
      getMyEventById(targetId)
        .then((event) => {
          if (!cancelled) setLoaded({ id: targetId, event, failed: false })
        })
        .catch(() => {
          if (!cancelled) setLoaded({ id: targetId, event: undefined, failed: true })
        })
    }

    return () => {
      cancelled = true
    }
  }, [id])

  if (!id) return { status: 'not-found' }
  // A result for a different id (or none yet) means we are still loading this one.
  if (!loaded || loaded.id !== id) return { status: 'loading' }
  if (loaded.failed) return { status: 'error' }
  if (!loaded.event) return { status: 'not-found' }
  return { status: 'ready', event: loaded.event }
}