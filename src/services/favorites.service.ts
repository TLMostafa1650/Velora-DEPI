/**
 * MOCK FAVORITES SERVICE — keeps each user's saved providers in localStorage.
 * Replace the function bodies with API calls; the signatures can stay the same.
 */
import { mockProviders } from '../data/providers'
import { delay, readList, writeJSON } from '../lib/storage'
import type { Favorite } from '../types/favorite'

const LATENCY_MS = 150
const keyFor = (userId: string) => `eventora.mock.favorites.${userId}`

export const favoritesStorageKey = keyFor

export class FavoriteError extends Error {
  readonly code: 'not_found'
  constructor(message: string) {
    super(message)
    this.name = 'FavoriteError'
    this.code = 'not_found'
  }
}

function isFavorite(value: unknown): value is Favorite {
  if (typeof value !== 'object' || value === null) return false
  const f = value as Record<string, unknown>
  return typeof f['providerId'] === 'string' && typeof f['savedAt'] === 'string'
}

function read(userId: string): Favorite[] {
  return readList(keyFor(userId), isFavorite)
}

/** Most recently saved first. */
export async function getFavorites(userId: string): Promise<Favorite[]> {
  await delay(LATENCY_MS)
  return read(userId)
}

export async function addFavorite(userId: string, providerId: string): Promise<Favorite[]> {
  await delay(LATENCY_MS)
  if (!mockProviders.some((provider) => provider.id === providerId)) {
    throw new FavoriteError('This provider is no longer available.')
  }
  const current = read(userId)
  if (current.some((favorite) => favorite.providerId === providerId)) return current
  const next = [{ providerId, savedAt: new Date().toISOString() }, ...current]
  writeJSON(keyFor(userId), next)
  return next
}

export async function removeFavorite(userId: string, providerId: string): Promise<Favorite[]> {
  await delay(LATENCY_MS)
  const next = read(userId).filter((favorite) => favorite.providerId !== providerId)
  writeJSON(keyFor(userId), next)
  return next
}
