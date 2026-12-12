import { CalendarHeart, Heart, Images, LayoutDashboard, LayoutTemplate, ListChecks, Ticket, UserRound, Users, Wallet } from 'lucide-react'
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
  { label: "Templates", to: "/templates" },
  { label: "Services", to: "/services" },
];


export const dashboardNav: DashboardNavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My events', to: '/dashboard/events', icon: CalendarHeart },
  { label: 'Templates', to: '/dashboard/templates', icon: LayoutTemplate },
  { label: 'Tasks', to: '/dashboard/planner', icon: ListChecks },
  { label: 'Budget', to: '/dashboard/budget', icon: Wallet },
  { label: 'Guests', to: '/dashboard/guests', icon: Users },
  { label: 'Memories', to: '/dashboard/memories', icon: Images },
  { label: 'My bookings', to: '/dashboard/bookings', icon: Ticket },
  { label: 'Favorites', to: '/dashboard/favorites', icon: Heart },
  { label: 'Profile', to: '/dashboard/profile', icon: UserRound },
]
