import { CalendarHeart, Heart, LayoutDashboard, Settings, Ticket, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavLinkItem {
  label: string
  to: string
}

export interface DashboardNavItem extends NavLinkItem {
  icon: LucideIcon
  /** Match the path exactly (used for the dashboard index). */
  end?: boolean
}

/** Links shown in the main navbar for everyone. */
export const publicNavLinks: NavLinkItem[] = [
  { label: 'Explore events', to: '/events' },
  { label: 'Services', to: '/services' },
]

/**
 * Dashboard sidebar. To plug a feature in, replace the matching route element
 * in `app/router.tsx`; this list does not need to change.
 */
export const dashboardNav: DashboardNavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My events', to: '/dashboard/events', icon: CalendarHeart },
  { label: 'My bookings', to: '/dashboard/bookings', icon: Ticket },
  { label: 'Favorites', to: '/dashboard/favorites', icon: Heart },
  { label: 'Profile', to: '/dashboard/profile', icon: UserRound },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
]
