/** Carries a one-time success message to the next page through navigation state. */
export function createFlashState(message: string) {
  return { flash: message }
}

export function readFlash(state: unknown): string | null {
  if (typeof state !== 'object' || state === null) return null
  const flash = (state as Record<string, unknown>)['flash']
  return typeof flash === 'string' ? flash : null
}
