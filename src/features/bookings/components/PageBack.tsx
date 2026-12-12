import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export function PageBack({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className="group mb-6 inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-dark transition-colors hover:text-ink">
      <ArrowLeft className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-0.5" aria-hidden="true" />
      {children}
    </Link>
  )
}
