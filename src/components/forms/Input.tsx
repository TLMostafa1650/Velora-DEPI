import { forwardRef } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: LucideIcon
  /** Content pinned to the right inside the field (e.g. a visibility toggle). */
  endAdornment?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { icon: Icon, endAdornment, className = '', ...props },
  ref,
) {
  return (
    <div className="relative">
      {Icon && <Icon aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />}
      <input
        ref={ref}
        className={`block w-full rounded-xl border border-champagne-dark bg-white py-2.5 text-base text-ink placeholder:text-muted
          transition-colors focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/25
          disabled:cursor-not-allowed disabled:bg-champagne-light disabled:text-muted-dark
          aria-[invalid=true]:border-red-700 aria-[invalid=true]:focus:ring-red-700/20
          ${Icon ? 'pl-10' : 'pl-3.5'} ${endAdornment ? 'pr-12' : 'pr-3.5'} ${className}`}
        {...props}
      />
      {endAdornment && <div className="absolute inset-y-0 right-1.5 flex items-center">{endAdornment}</div>}
    </div>
  )
})
