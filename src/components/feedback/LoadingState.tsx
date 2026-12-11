import { LoaderCircle } from 'lucide-react'

interface LoadingStateProps {
  label?: string
  /** Fills most of the viewport; use for route-level loading. */
  fullPage?: boolean
  className?: string
}

export function LoadingState({ label = 'Loading…', fullPage = false, className = '' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-muted-dark ${fullPage ? 'min-h-[60vh]' : 'py-12'} ${className}`}
    >
      <LoaderCircle className="h-7 w-7 animate-spin text-burgundy" aria-hidden="true" />
      <p className="text-sm">{label}</p>
    </div>
  )
}
