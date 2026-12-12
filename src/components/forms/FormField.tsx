import { CircleAlert } from 'lucide-react'
import { useId } from 'react'
import type { ReactNode } from 'react'

export interface FieldA11yProps {
  id: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean
}

interface FormFieldProps {
  /** Set when something else (like focusing the first invalid field) needs to find the control by id. */
  id?: string
  label: string
  error?: string
  hint?: string
  optional?: boolean
  className?: string
  /** Receives the id and ARIA props to spread onto the control so label, hint and error stay linked. */
  children: (field: FieldA11yProps) => ReactNode
}

export function FormField({ id: givenId, label, error, hint, optional, className = '', children }: FormFieldProps) {
  const generatedId = useId()
  const id = givenId ?? generatedId
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {optional && <span className="ml-1.5 font-normal text-muted-dark">(optional)</span>}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && !error && <p id={hintId} className="mt-1.5 text-xs text-muted-dark">{hint}</p>}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-sm text-red-800">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  )
}
