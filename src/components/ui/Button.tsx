import { Loader2 } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  /** Shows a spinner and disables the button while an action is running. */
  isLoading?: boolean
}

const variants = {
  primary: 'bg-slate-900 text-white shadow-sm hover:bg-slate-700 focus-visible:ring-slate-900',
  secondary:
    'border border-slate-300 bg-white text-slate-900 shadow-sm hover:border-slate-400 hover:bg-slate-50 focus-visible:ring-slate-900',
  ghost: 'text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-900',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-600',
}

export function Button({
  children,
  variant = 'primary',
  isLoading = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  // While loading, keep the button fully visible (the spinner explains why it is
  // disabled). A plain disabled button is dimmed.
  const disabledStyle = isLoading
    ? 'disabled:cursor-wait'
    : 'disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 motion-safe:enabled:active:scale-[0.98] ${disabledStyle} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  )
}
