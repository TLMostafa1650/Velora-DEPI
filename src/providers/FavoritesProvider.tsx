import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { FavoritesContext } from '../features/favorites/context/favorites-context'
import type { FavoritesContextValue, FavoritesStatus } from '../features/favorites/context/favorites-context'
import { useAuth } from '../features/auth/hooks/useAuth'
import { addFavorite, favoritesStorageKey, getFavorites, removeFavorite } from '../services/favorites.service'
import type { Favorite } from '../types/favorite'

/** Keeps the signed-in user's saved providers in one place so every heart button stays in sync. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [status, setStatus] = useState<FavoritesStatus>('idle')
  const [reloadToken, setReloadToken] = useState(0)

  const userIdRef = useRef(userId)
  userIdRef.current = userId
  const favoritesRef = useRef(favorites)
  favoritesRef.current = favorites
  // Ignores a second click on the same provider while the first is still being saved.
  const inFlight = useRef(new Set<string>())

  useEffect(() => {
    if (!userId) {
      setFavorites([])
      setStatus('idle')
      return
    }
    let active = true
    setStatus('loading')
    getFavorites(userId)
      .then((list) => {
        if (!active) return
        setFavorites(list)
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [userId, reloadToken])

  // Another tab changed the saved list: load it again.
  useEffect(() => {
    if (!userId) return
    const key = favoritesStorageKey(userId)
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setReloadToken((token) => token + 1)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [userId])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  const isFavorite = useCallback((providerId: string) => favorites.some((f) => f.providerId === providerId), [favorites])

  const toggleFavorite = useCallback<FavoritesContextValue['toggleFavorite']>(async (providerId) => {
    const currentUser = userIdRef.current
    if (!currentUser) throw new Error('Log in to save favorites.')
    if (inFlight.current.has(providerId)) return

    const existing = favoritesRef.current.find((f) => f.providerId === providerId)
    inFlight.current.add(providerId)

    if (existing) {
      setFavorites((list) => list.filter((f) => f.providerId !== providerId))
    } else {
      const optimistic: Favorite = { providerId, savedAt: new Date().toISOString() }
      setFavorites((list) => [optimistic, ...list.filter((f) => f.providerId !== providerId)])
    }

    try {
      if (existing) await removeFavorite(currentUser, providerId)
      else await addFavorite(currentUser, providerId)
    } catch (error) {
      if (userIdRef.current === currentUser) {
        // Undo the optimistic change.
        setFavorites((list) =>
          existing
            ? [existing, ...list.filter((f) => f.providerId !== providerId)].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
            : list.filter((f) => f.providerId !== providerId),
        )
      }
      throw error
    } finally {
      inFlight.current.delete(providerId)
    }
  }, [])

  const value = useMemo<FavoritesContextValue>(
    () => ({ status, favorites, isFavorite, toggleFavorite, reload }),
    [status, favorites, isFavorite, toggleFavorite, reload],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
