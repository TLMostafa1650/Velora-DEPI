import { CalendarHeart, Heart, LayoutDashboard, Settings, Ticket, UserRound } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavLinkItem {
  label: string
  to: string
}

export interface DashboardNavItem extends NavLinkItem {
  icon: LucideIcon
  end?: boolean
}

export const publicNavLinks: NavLinkItem[] = [
  { label: "Explore events", to: "/my-events" },
  { label: "Services", to: "/services" },
];


export const dashboardNav: DashboardNavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My events', to: '/my-events', icon: CalendarHeart },
  { label: 'My bookings', to: '/dashboard/bookings', icon: Ticket },
  { label: 'Favorites', to: '/dashboard/favorites', icon: Heart },
  { label: 'Profile', to: '/dashboard/profile', icon: UserRound },
  { label: 'Settings', to: '/dashboard/settings', icon: Settings },
]
