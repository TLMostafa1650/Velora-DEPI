import { Images, LayoutTemplate, ListChecks, MailPlus, Users, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

const TOOLS = [
  { label: 'Invitation design', description: 'Pick and customize a template', to: '/dashboard/events/:id/invitation', icon: LayoutTemplate },
  { label: 'Tasks', description: 'Track what still needs doing', to: '/dashboard/planner', icon: ListChecks },
  { label: 'Budget', description: 'Plan and track expenses', to: '/dashboard/budget', icon: Wallet },
  { label: 'Guests & invitation', description: 'Invite guests and see RSVPs', to: '/dashboard/guests', icon: Users },
  { label: 'Memories', description: 'Photos and guest messages', to: '/dashboard/memories', icon: Images },
] as const

/** Shortcuts from an event to every tool that works on it. */
export function EventToolsCard({ eventId }: { eventId: string }) {
  return (
    <section aria-labelledby="event-tools" className="rounded-2xl border border-champagne bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="event-tools" className="text-lg font-semibold text-ink">Plan this event</h2>
        <Link
          to={`/invitation/${eventId}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-dark underline-offset-4 hover:text-ink hover:underline"
        >
          <MailPlus className="h-4 w-4" aria-hidden="true" />
          Preview invitation
        </Link>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {TOOLS.map(({ label, description, to, icon: Icon }) => (
          <li key={label}>
            <Link
              to={to.includes(':id') ? to.replace(':id', encodeURIComponent(eventId)) : `${to}?eventId=${encodeURIComponent(eventId)}`}
              className="flex h-full items-start gap-3 rounded-xl border border-champagne p-4 transition-colors hover:border-burgundy hover:bg-champagne-light"
            >
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-dark" aria-hidden="true" />
              <span>
                <span className="block font-medium text-ink">{label}</span>
                <span className="mt-0.5 block text-sm text-muted-dark">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
