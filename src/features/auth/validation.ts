import type { FormErrors } from '../../hooks/useForm'

export type LoginValues = { email: string; password: string; remember: boolean }
export type RegisterValues = { fullName: string; email: string; password: string; confirmPassword: string; acceptTerms: boolean }
export type ProfileValues = { fullName: string; phone: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value: string): string | undefined {
  const email = value.trim()
  if (!email) return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address, like name@example.com.'
  return undefined
}

export function validateNewPassword(value: string): string | undefined {
  if (!value) return 'Create a password.'
  if (value.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Include at least one letter and one number.'
  return undefined
}

export function validateFullName(value: string): string | undefined {
  const name = value.trim()
  if (!name) return 'Enter your full name.'
  if (name.length < 2) return 'Your name needs at least 2 characters.'
  if (name.length > 80) return 'Keep your name under 80 characters.'
  return undefined
}

export function validatePhone(value: string): string | undefined {
  const phone = value.trim()
  if (!phone) return undefined
  const digits = phone.replace(/\D/g, '')
  if (!/^\+?[\d\s\-()]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    return 'Enter a valid phone number, like +20 100 123 4567.'
  }
  return undefined
}

export function validateLogin(values: LoginValues): FormErrors<LoginValues> {
  const errors: FormErrors<LoginValues> = {}
  const email = validateEmail(values.email)
  if (email) errors.email = email
  if (!values.password) errors.password = 'Enter your password.'
  return errors
}

export function validateRegister(values: RegisterValues): FormErrors<RegisterValues> {
  const errors: FormErrors<RegisterValues> = {}
  const fullName = validateFullName(values.fullName)
  const email = validateEmail(values.email)
  const password = validateNewPassword(values.password)
  if (fullName) errors.fullName = fullName
  if (email) errors.email = email
  if (password) errors.password = password
  if (!values.confirmPassword) errors.confirmPassword = 'Confirm your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'The passwords do not match.'
  if (!values.acceptTerms) errors.acceptTerms = 'Accept the terms to create your account.'
  return errors
}

export function validateProfile(values: ProfileValues): FormErrors<ProfileValues> {
  const errors: FormErrors<ProfileValues> = {}
  const fullName = validateFullName(values.fullName)
  const phone = validatePhone(values.phone)
  if (fullName) errors.fullName = fullName
  if (phone) errors.phone = phone
  return errors
}

export function validateForgotPassword(values: { email: string }): FormErrors<{ email: string }> {
  const email = validateEmail(values.email)
  return email ? { email } : {}
}
