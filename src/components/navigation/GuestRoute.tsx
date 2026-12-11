import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { LoadingState } from '../feedback/LoadingState'

/** For login/register pages: signed-in users are sent on to where they were headed, or the dashboard. */
export function GuestRoute({ children }: { children?: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <div className="min-h-screen bg-ivory"><LoadingState fullPage label="Loading…" /></div>
  if (status === 'authenticated') {
    const from = (location.state as { from?: Location } | null)?.from
    return <Navigate to={from ?? '/dashboard'} replace />
  }
  return <>{children ?? <Outlet />}</>
}
