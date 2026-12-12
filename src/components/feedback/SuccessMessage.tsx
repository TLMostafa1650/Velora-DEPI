import { CircleCheck } from 'lucide-react'

interface SuccessMessageProps {
  title?: string
  message: string
  className?: string
}

export function SuccessMessage({ title, message, className = '' }: SuccessMessageProps) {
  return (
    <div role="status" className={`flex items-start gap-3 rounded-xl border border-forest/20 bg-forest-light px-4 py-3 text-sm text-forest ${className}`}>
      <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <p>{message}</p>
      </div>
    </div>
  )
}
