import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { SuccessMessage } from '../../../components/feedback/SuccessMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Button } from '../../../components/ui/Button'
import { useForm } from '../../../hooks/useForm'
import { requestPasswordReset } from '../../../services/auth.service'
import { AuthShell } from '../components/AuthShell'
import { getErrorMessage } from '../utils/errors'
import { validateForgotPassword } from '../validation'

export function ForgotPasswordPage() {
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm({ email: '' }, validateForgotPassword)

  const onSubmit = form.handleSubmit(async ({ email }) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      await requestPasswordReset(email)
      setSentTo(email.trim())
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email and we will send you a link to choose a new one."
      footer={<Link to="/login" className="font-semibold text-burgundy underline-offset-4 hover:underline">Back to log in</Link>}
    >
      {sentTo ? (
        <SuccessMessage
          title="Check your inbox"
          message={`If an account exists for ${sentTo}, reset instructions are on their way. (Demo mode: no email is actually sent.)`}
        />
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {submitError && <ErrorMessage message={submitError} />}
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
          <Button type="submit" size="lg" fullWidth loading={submitting}>
            {submitting ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </AuthShell>
  )
}
