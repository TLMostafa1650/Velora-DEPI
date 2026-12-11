import { createContext } from 'react'
import type { Favorite } from '../../../types/favorite'

export type FavoritesStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface FavoritesContextValue {
  status: FavoritesStatus
  /** Most recently saved first. */
  favorites: Favorite[]
  isFavorite: (providerId: string) => boolean
  /** Saves or removes a provider. Updates the UI first and undoes it if saving fails. */
  toggleFavorite: (providerId: string) => Promise<void>
  reload: () => void
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null)
