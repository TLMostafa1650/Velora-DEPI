import { CalendarPlus, ListChecks, Store, Users, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'

const actions = [
  { label: 'Plan a new event', to: '/dashboard/events/new', icon: CalendarPlus },
  { label: 'Find services', to: '/services', icon: Store },
  { label: 'Manage your guest list', to: '/dashboard/guests', icon: Users },
  { label: 'Track your budget', to: '/dashboard/budget', icon: Wallet },
  { label: 'Plan your tasks', to: '/dashboard/planner', icon: ListChecks },
]

export function QuickActions() {
  return (
    <Card as="section" aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" className="mb-4 font-display text-2xl font-semibold text-ink">Quick actions</h2>
      <ul className="space-y-2">
        {actions.map(({ label, to, icon: Icon }) => (
          <li key={label}>
            <Link
              to={to}
              className="flex items-center gap-3 rounded-2xl border border-champagne px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-burgundy hover:bg-burgundy-tint"
            >
              <Icon className="h-[18px] w-[18px] text-burgundy" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
