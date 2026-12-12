import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  /** Same as `action`. */
  children?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, children, className = '' }: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center animate-fade-up rounded-2xl border border-dashed border-champagne-dark bg-white px-6 py-10 text-center ${className}`}>
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-champagne-light text-burgundy">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-dark">{description}</p>}
      {(action ?? children) && <div className="mt-5">{action ?? children}</div>}
    </div>
  )
}
