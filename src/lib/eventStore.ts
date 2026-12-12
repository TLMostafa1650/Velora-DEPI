import { StorageError, createId, writeJSON } from './storage'

/**
 * Tiny helper for the mock services that keep one flat list per feature in localStorage and
 * filter it by event. Damaged items are dropped instead of crashing the page.
 * Replace the service bodies with API calls when a backend exists.
 */
export function createEventStore<T extends { id: string; eventId: string }>(
  key: string,
  isItem: (value: unknown) => value is T,
) {
  function readAll(): T[] {
    try {
      const raw = window.localStorage.getItem(key)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter(isItem) : []
    } catch {
      return []
    }
  }

  const writeAll = (items: T[]) => writeJSON(key, items)

  return {
    list: (eventId: string): T[] => readAll().filter((item) => item.eventId === eventId),
    readAll,
    writeAll,
    add(item: T): void {
      writeAll([...readAll(), item])
    },
    update(id: string, change: (item: T) => T): T {
      const all = readAll()
      const existing = all.find((item) => item.id === id)
      if (!existing) throw new StorageError('This item no longer exists.')
      const changed = change(existing)
      writeAll(all.map((item) => (item.id === id ? changed : item)))
      return changed
    },
    remove(id: string): void {
      writeAll(readAll().filter((item) => item.id !== id))
    },
    removeForEvent(eventId: string): void {
      writeAll(readAll().filter((item) => item.eventId !== eventId))
    },
    newId: (prefix: string) => createId(prefix),
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
