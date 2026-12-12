import { Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { Checkbox } from '../../../components/forms/Checkbox'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { PasswordInput } from '../../../components/forms/PasswordInput'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { useForm } from '../../../hooks/useForm'
import { AuthShell } from '../components/AuthShell'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'
import { validateRegister } from '../validation'
import type { RegisterValues } from '../validation'

export function RegisterPage() {
  const { register } = useAuth()
  const location = useLocation()
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [termsOpen, setTermsOpen] = useState(false)
  const form = useForm<RegisterValues>(
    { fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
    validateRegister,
  )

  const onSubmit = form.handleSubmit(async ({ fullName, email, password }) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      // On success <GuestRoute> redirects to the dashboard.
      await register({ fullName, email, password })
    } catch (error) {
      setSubmitError(getErrorMessage(error))
      setSubmitting(false)
    }
  })

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start planning your next celebration in a few minutes."
      footer={<>Already have an account? <Link to="/login" state={location.state} className="font-semibold text-burgundy underline-offset-4 hover:underline">Log in</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {submitError && <ErrorMessage title="We could not create your account" message={submitError} />}

        <FormField label="Full name" error={form.errors.fullName}>
          {(field) => (
            <Input
              {...field}
              name="fullName"
              icon={UserRound}
              autoComplete="name"
              placeholder="Sara Hassan"
              value={form.values.fullName}
              onChange={(event) => form.setValue('fullName', event.target.value)}
              onBlur={() => form.touch('fullName')}
            />
          )}
        </FormField>

        <FormField label="Email" error={form.errors.email}>
          {(field) => (
            <Input
              {...field}
              type="email"
              name="email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
              value={form.values.email}
              onChange={(event) => form.setValue('email', event.target.value)}
              onBlur={() => form.touch('email')}
            />
          )}
        </FormField>

        <FormField label="Password" error={form.errors.password} hint="At least 8 characters, with a letter and a number.">
          {(field) => (
            <PasswordInput
              {...field}
              name="password"
              autoComplete="new-password"
              value={form.values.password}
              onChange={(event) => form.setValue('password', event.target.value)}
              onBlur={() => form.touch('password')}
            />
          )}
        </FormField>

        <FormField label="Confirm password" error={form.errors.confirmPassword}>
          {(field) => (
            <PasswordInput
              {...field}
              name="confirmPassword"
              autoComplete="new-password"
              value={form.values.confirmPassword}
              onChange={(event) => form.setValue('confirmPassword', event.target.value)}
              onBlur={() => form.touch('confirmPassword')}
            />
          )}
        </FormField>

        <Checkbox
          name="acceptTerms"
          checked={form.values.acceptTerms}
          onChange={(event) => form.setValue('acceptTerms', event.target.checked)}
          error={form.errors.acceptTerms}
          label={
            <>
              I agree to the{' '}
              <button type="button" onClick={() => setTermsOpen(true)} className="font-semibold text-burgundy underline underline-offset-4">
                terms and conditions
              </button>
            </>
          }
        />

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <Modal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        title="Terms and conditions"
        description="Demo text for the Velora prototype."
        footer={<Button onClick={() => setTermsOpen(false)}>Close</Button>}
      >
        <div className="space-y-3 text-sm leading-relaxed text-muted-dark">
          <p>This is a demonstration build of Velora. Accounts you create here exist only in this browser and are not sent to any server.</p>
          <p>Replace this text with Velora’s approved terms of service and privacy policy before launch.</p>
        </div>
      </Modal>
    </AuthShell>
  )
}
