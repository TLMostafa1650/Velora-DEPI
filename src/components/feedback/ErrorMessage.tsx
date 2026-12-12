import { CircleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

interface ErrorMessageProps {
  title?: string
  message: string
  /** Optional recovery action, such as a retry button. */
  action?: ReactNode
  className?: string
}

export function ErrorMessage({ title, message, action, className = '' }: ErrorMessageProps) {
  return (
    <div role="alert" className={`flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 ${className}`}>
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <p>{message}</p>
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  )
}
