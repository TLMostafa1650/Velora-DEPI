/** Small helpers for the mock services that keep their data in localStorage. */

export class StorageError extends Error {
  constructor(message = 'We could not save your changes. Your browser storage may be full or disabled.') {
    super(message)
    this.name = 'StorageError'
  }
}

/** Reads a JSON array and keeps only the items that pass `isItem`, so damaged data never crashes the UI. */
export function readList<T>(key: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isItem) : []
  } catch {
    return []
  }
}

export function hasKey(key: string): boolean {
  try {
    return window.localStorage.getItem(key) !== null
  } catch {
    return true
  }
}

export function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new StorageError()
  }
}

export const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}
