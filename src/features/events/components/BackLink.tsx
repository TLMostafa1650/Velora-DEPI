import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function BackLink() {
  return (
    <Link
      to="/dashboard/events"
      className="group inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-dark transition-colors duration-150 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2"
    >
      <ArrowLeft
        className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5"
        aria-hidden="true"
      />
      Back to my events
    </Link>
  )
}
