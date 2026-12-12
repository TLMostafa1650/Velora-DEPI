import type { ElementType, HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  padding?: 'none' | 'sm' | 'md' | 'lg'
  children: ReactNode
}

const paddings = { none: '', sm: 'p-4', md: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' }

export function Card({ as: Tag = 'div', padding = 'md', className = '', children, ...props }: CardProps) {
  return (
    <Tag className={`rounded-3xl border border-champagne bg-white shadow-soft ${paddings[padding]} ${className}`} {...props}>
      {children}
    </Tag>
  )
}
