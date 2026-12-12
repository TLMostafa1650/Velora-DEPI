import { useCallback, useMemo, useState } from 'react'
import type { FormEvent } from 'react'

export type FormErrors<T> = Partial<Record<keyof T, string>>

/**
 * Small controlled-form helper. `validate` must be a stable function (declare it at module
 * level) and should only add keys for fields that have an error. Errors become visible once a
 * field is blurred or the form is submitted; the first invalid field is focused on submit.
 */
export function useForm<T extends Record<string, string | boolean>>(
  initialValues: T,
  validate: (values: T) => FormErrors<T>,
) {
  const [values, setValues] = useState<T>(initialValues)
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const allErrors = useMemo(() => validate(values), [validate, values])

  const errors = useMemo(() => {
    const visible: FormErrors<T> = {}
    ;(Object.keys(allErrors) as (keyof T)[]).forEach((key) => {
      if (submitted || touched[key]) visible[key] = allErrors[key]
    })
    return visible
  }, [allErrors, submitted, touched])

  const setValue = useCallback(<K extends keyof T>(name: K, value: T[K]) => {
    setValues((previous) => ({ ...previous, [name]: value }) as T)
  }, [])

  const touch = useCallback((name: keyof T) => {
    setTouched((previous) => ({ ...previous, [name]: true }))
  }, [])

  const handleSubmit = (onValid: (values: T) => void | Promise<void>) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(allErrors).length > 0) {
      const form = event.currentTarget
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    void onValid(values)
  }

  return { values, errors, setValue, touch, handleSubmit }
}
