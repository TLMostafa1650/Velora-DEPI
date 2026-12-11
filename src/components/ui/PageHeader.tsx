import type { ReactNode } from 'react'
import { Ornament } from './Ornament'

interface PageHeaderProps {
  title: string
  description?: string
  /** Buttons or links aligned to the right on larger screens. */
  actions?: ReactNode
  className?: string
}

export function PageHeader({ title, description, actions, className = '' }: PageHeaderProps) {
  return (
    <header className={`mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div>
        <h1 className="font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{title}</h1>
        <Ornament className="mt-3" />
        {description && <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-dark">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </header>
  )
}
