import { LogOut } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useLogout } from '../../features/auth/hooks/useLogout'
import { dashboardNav } from '../../lib/navigation'
import type { DashboardNavItem } from '../../lib/navigation'
import { Card } from '../cards/Card'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Sidebar } from './Sidebar'

/**
 * Shell for every customer dashboard page. Teammates add pages as children of the
 * `/dashboard` route in `app/router.tsx`; the sidebar and chrome stay untouched.
 */
export function DashboardLayout({ items = dashboardNav }: { items?: DashboardNavItem[] }) {
  const { user } = useAuth()
  const logout = useLogout()

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
      <Sidebar
        items={items}
        footer={
          user && (
            <Card padding="sm">
              <div className="flex items-center gap-3">
                <Avatar name={user.fullName} src={user.avatarUrl} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                  <p className="truncate text-xs text-muted-dark">{user.email}</p>
                </div>
              </div>
              <Button variant="secondary" size="sm" fullWidth className="mt-4" onClick={() => void logout()}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </Button>
            </Card>
          )
        }
      />
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  )
}
