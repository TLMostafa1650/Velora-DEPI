import { useCallback, useEffect, useState } from 'react'
import { getProviderById } from '../../../services/providers.service'
import type { ServiceProvider } from '../../../types/provider'

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; provider: ServiceProvider }

export function useProvider(providerId: string | undefined) {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    if (!providerId) {
      setState({ status: 'not-found' })
      return
    }
    let cancelled = false
    setState({ status: 'loading' })
    getProviderById(providerId)
      .then((provider) => {
        if (cancelled) return
        setState(provider ? { status: 'ready', provider } : { status: 'not-found' })
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [providerId, reloadToken])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  return { state, reload }
}
