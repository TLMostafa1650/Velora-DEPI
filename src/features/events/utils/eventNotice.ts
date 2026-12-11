export interface EventNotice {
  variant: 'success'
  message: string
}

export interface EventNoticeState {
  notice: EventNotice
}

/** Builds the navigation state that carries a success message to the next page. */
export function createNoticeState(message: string): EventNoticeState {
  return { notice: { variant: 'success', message } }
}

/** Safely reads a notice from navigation state, or returns null if there isn't one. */
export function readNotice(state: unknown): EventNotice | null {
  if (typeof state !== 'object' || state === null) return null

  const notice = (state as Record<string, unknown>)['notice']
  if (typeof notice !== 'object' || notice === null) return null

  const candidate = notice as Record<string, unknown>
  const message = candidate['message']
  if (candidate['variant'] !== 'success' || typeof message !== 'string') return null

  return { variant: 'success', message }
}