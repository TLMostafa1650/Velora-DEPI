import type { CSSProperties } from 'react'

const STEP_MS = 60
const MAX_STEPS = 8

/**
 * Inline style that delays an entrance animation by `index` steps, so a group of
 * elements appears one after another. The delay is capped so long lists never wait.
 */
export function staggerStyle(index: number): CSSProperties {
  return { animationDelay: `${Math.min(index, MAX_STEPS) * STEP_MS}ms` }
}
