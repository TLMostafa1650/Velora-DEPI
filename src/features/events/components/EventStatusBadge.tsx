import type { EventStatus } from '../types/managedEvent'
import { STATUS_LABELS } from '../utils/eventStatus'

const STYLES: Record<EventStatus, { badge: string; dot: string }> = {
  upcoming: { badge: 'bg-sky-50 text-sky-700 ring-sky-600/20', dot: 'bg-sky-500' },
  ongoing: { badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
  completed: { badge: 'bg-slate-100 text-slate-600 ring-slate-500/20', dot: 'bg-slate-400' },
}

interface EventStatusBadgeProps {
  status: EventStatus
}

export function EventStatusBadge({ status }: EventStatusBadgeProps) {
  const style = STYLES[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${style.badge}`}
    >
      {/* Only a live event pulses, so the motion carries meaning. */}
      <span
        className={`h-1.5 w-1.5 rounded-full ${style.dot} ${status === 'ongoing' ? 'motion-safe:animate-pulse' : ''}`}
        aria-hidden="true"
      />
      {STATUS_LABELS[status]}
    </span>
  )
}