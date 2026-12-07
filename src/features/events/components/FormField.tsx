import type { ReactNode } from 'react'

export interface FieldControlProps {
  id: string
  'aria-invalid': boolean
  'aria-describedby'?: string
}

interface FormFieldProps {
  id: string
  label: string
  error?: string | undefined
  hint?: string
  optional?: boolean
  children: (control: FieldControlProps) => ReactNode
}

export function FormField({ id, label, error, hint, optional = false, children }: FormFieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ')

  const control: FieldControlProps = {
    id,
    'aria-invalid': Boolean(error),
    ...(describedBy ? { 'aria-describedby': describedBy } : {}),
  }

  return (
    <div>
      <label
        htmlFor={id}
        className={`mb-1.5 block text-sm font-medium transition-colors duration-150 ${
          error ? 'text-red-700' : 'text-slate-900'
        }`}
      >
        {label}
        {optional ? <span className="font-normal text-slate-500"> (optional)</span> : null}
      </label>
      {children(control)}
      {hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      ) : null}
      {error ? (
        // key={error}: a new message fades in again instead of swapping silently.
        <p
          key={error}
          id={errorId}
          className="mt-1.5 animate-fade-in text-sm font-medium text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
