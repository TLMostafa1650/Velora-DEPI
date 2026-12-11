import { useEffect, useState } from 'react'

/** Returns the current time and refreshes it every `intervalMs` milliseconds. */
export function useNow(intervalMs: number): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = window.setInterval(() => setNow(new Date()), intervalMs)
    // Cleanup: stop the timer when the component unmounts.
    return () => window.clearInterval(timerId)
  }, [intervalMs])

  return now
}