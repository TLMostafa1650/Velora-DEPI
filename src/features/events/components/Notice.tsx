import type { ReactNode } from 'react'
import { Check, Info, X } from 'lucide-react'

interface NoticeProps {
  variant: 'success' | 'error'
  children: ReactNode
  onDismiss?: () => void
}

const STYLES = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  error: 'border-red-200 bg-red-50 text-red-900',
}

const ICON_STYLES = {
  success: 'text-emerald-600',
  error: 'text-red-600',
}

export function Notice({ variant, children, onDismiss }: NoticeProps) {
  const Icon = variant === 'success' ? Check : Info

  return (
    <div
      role={variant === 'success' ? 'status' : 'alert'}
      className={`flex animate-fade-up items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${STYLES[variant]}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${ICON_STYLES[variant]}`} aria-hidden="true" />
      <div className="flex-1">{children}</div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="-m-1 rounded-md p-1 transition-colors duration-150 hover:bg-black/5 active:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
