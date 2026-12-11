import { forwardRef } from 'react'
import type { TextareaHTMLAttributes } from 'react'

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className = '', rows = 4, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`block w-full resize-y rounded-xl border border-champagne-dark bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted
        transition-colors focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy/25
        disabled:cursor-not-allowed disabled:bg-champagne-light disabled:text-muted-dark
        aria-[invalid=true]:border-red-700 aria-[invalid=true]:focus:ring-red-700/20 ${className}`}
      {...props}
    />
  )
})
