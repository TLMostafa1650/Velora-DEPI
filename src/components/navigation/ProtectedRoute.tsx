import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { LoadingState } from '../feedback/LoadingState'

/**
 * Guards pages that need a signed-in user. Use as a layout route (renders an <Outlet />)
 * or wrap an element directly. Guests are sent to /login and returned to the page they
 * asked for after signing in.
 */
export function ProtectedRoute({ children }: { children?: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <LoadingState fullPage label="Checking your session…" />
  if (status === 'unauthenticated') return <Navigate to="/login" replace state={{ from: location }} />
  return <>{children ?? <Outlet />}</>
}
