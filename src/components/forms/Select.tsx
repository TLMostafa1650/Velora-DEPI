import { ChevronDown } from 'lucide-react'
import { forwardRef } from 'react'
import type { SelectHTMLAttributes } from 'react'

/** Native select styled like <Input>. Pass <option> children. */
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className = '', children, ...props },
  ref,
) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={`block w-full appearance-none rounded-xl border border-champagne-dark bg-white py-2.5 pl-3.5 pr-10 text-base text-ink
          transition-colors focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/25
          disabled:cursor-not-allowed disabled:bg-champagne-light disabled:text-muted-dark
          aria-[invalid=true]:border-red-700 aria-[invalid=true]:focus:ring-red-700/20 ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-dark" />
    </div>
  )
})
