import { Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { Checkbox } from '../../../components/forms/Checkbox'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { PasswordInput } from '../../../components/forms/PasswordInput'
import { Button } from '../../../components/ui/Button'
import { useForm } from '../../../hooks/useForm'
import { DEMO_ACCOUNT } from '../../../services/auth.service'
import { AuthShell } from '../components/AuthShell'
import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'
import { validateLogin } from '../validation'
import type { LoginValues } from '../validation'

export function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: Location } | null)?.from
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const form = useForm<LoginValues>({ email: '', password: '', remember: true }, validateLogin)

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      // On success <GuestRoute> redirects to the page the user originally asked for.
      await login(values)
    } catch (error) {
      setSubmitError(getErrorMessage(error))
      setSubmitting(false)
    }
  })

  const useDemoAccount = () => {
    form.setValue('email', DEMO_ACCOUNT.email)
    form.setValue('password', DEMO_ACCOUNT.password)
    setSubmitError(null)
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to pick up your plans where you left off."
      footer={<>New to Velora? <Link to="/register" state={location.state} className="font-semibold text-burgundy underline-offset-4 hover:underline">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {from && !submitError && (
          <p className="rounded-xl bg-champagne-light px-4 py-3 text-sm text-ink" role="status">
            Log in to continue to <span className="font-semibold">{from.pathname}</span>.
          </p>
        )}
        {submitError && <ErrorMessage title="We could not log you in" message={submitError} />}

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

        <FormField label="Password" error={form.errors.password}>
          {(field) => (
            <PasswordInput
              {...field}
              name="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={form.values.password}
              onChange={(event) => form.setValue('password', event.target.value)}
              onBlur={() => form.touch('password')}
            />
          )}
        </FormField>

        <div className="flex items-center justify-between gap-4">
          <Checkbox
            label="Remember me"
            name="remember"
            checked={form.values.remember}
            onChange={(event) => form.setValue('remember', event.target.checked)}
          />
          <Link to="/forgot-password" className="text-sm font-medium text-burgundy underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border border-dashed border-gold bg-white/60 p-4">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <div className="text-sm">
            <p className="font-semibold text-ink">Demo account</p>
            <p className="mt-0.5 text-muted-dark">Sample events and bookings are included. Demo mode only: nothing is sent to a server.</p>
            <button type="button" onClick={useDemoAccount} className="mt-2 font-semibold text-burgundy underline-offset-4 hover:underline">
              Fill in demo credentials
            </button>
          </div>
        </div>
      </div>
    </AuthShell>
  )
}
