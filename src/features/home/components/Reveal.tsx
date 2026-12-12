import type { ReactNode } from 'react'
import { useReveal } from '../hooks/useReveal'

interface RevealProps {
  children: ReactNode
  /** Delay in milliseconds, so neighbours appear one after another. */
  delay?: number
  className?: string
}

/** Fades and lifts its content in when it scrolls into view. */
export function Reveal({ children, delay = 0, className = '' }: RevealProps) {
  const [ref, visible] = useReveal<HTMLDivElement>()
  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      className={`transition duration-700 ease-out motion-reduce:transition-none ${visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100'} ${className}`}
    >
      {children}
    </div>
  )
}
