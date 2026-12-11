import { Link } from 'react-router-dom'
import { APP_NAME } from '../../lib/constants'

interface LogoProps {
  /** `light` is for dark backgrounds. */
  tone?: 'dark' | 'light'
  className?: string
}

export function Logo({ tone = 'dark', className = '' }: LogoProps) {
  return (
    <Link
      to="/"
      aria-label={`${APP_NAME} home`}
      className={`inline-flex items-center gap-2 rounded-md ${className}`}
    >
      <span aria-hidden="true" className="block h-2.5 w-2.5 rotate-45 bg-gold" />
      <span className={`font-display text-2xl font-semibold tracking-tight ${tone === 'light' ? 'text-ivory' : 'text-forest'}`}>
        {APP_NAME}
      </span>
    </Link>
  )
}
