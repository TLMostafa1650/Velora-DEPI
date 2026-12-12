import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { DashboardNavItem } from '../../lib/navigation'

interface SidebarProps {
  items: DashboardNavItem[]
  /** Shown below the links on large screens (account card, log out). */
  footer?: ReactNode
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors lg:rounded-xl ${
    isActive ? 'bg-forest text-ivory shadow-sm' : 'text-ink hover:bg-champagne-light'
  }`

/** Vertical rail on large screens; a horizontally scrollable pill bar on smaller ones. */
export function Sidebar({ items, footer }: SidebarProps) {
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <nav aria-label="Dashboard">
        <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0">
          {items.map(({ label, to, icon: Icon, end }) => (
            <li key={to} className="shrink-0 lg:shrink">
              <NavLink to={to} end={end} className={linkClass}>
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      {footer && <div className="mt-6 hidden lg:block">{footer}</div>}
    </aside>
  )
}
