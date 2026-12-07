import type { EventStatus } from '../types/managedEvent'
import type { EventStats as EventStatsData } from '../utils/eventFilters'
import { staggerStyle } from '../utils/motion'

type StatusFilter = EventStatus | 'all'

interface Segment {
  value: StatusFilter
  label: string
  countKey: keyof EventStatsData
  dotClass: string | null
}

const SEGMENTS: Segment[] = [
  { value: 'all', label: 'Total events', countKey: 'total', dotClass: null },
  { value: 'upcoming', label: 'Upcoming', countKey: 'upcoming', dotClass: 'bg-sky-500' },
  { value: 'ongoing', label: 'Ongoing', countKey: 'ongoing', dotClass: 'bg-emerald-500' },
  { value: 'completed', label: 'Completed', countKey: 'completed', dotClass: 'bg-slate-400' },
]

interface EventStatsProps {
  stats: EventStatsData
  activeStatus: StatusFilter
  onSelect: (status: StatusFilter) => void
}

export function EventStats({ stats, activeStatus, onSelect }: EventStatsProps) {
  return (
    <div
      role="group"
      aria-label="Filter events by status"
      // gap-px on a slate-200 background draws the dividers between segments.
      className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-sm sm:grid-cols-4"
    >
      {SEGMENTS.map((segment, index) => {
        const isActive = activeStatus === segment.value

        return (
          <button
            key={segment.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(segment.value)}
            style={staggerStyle(index)}
            className={`animate-fade-up p-5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
              isActive
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-900 hover:bg-slate-50 active:bg-slate-100'
            }`}
          >
            <span className="block text-3xl font-semibold tabular-nums">
              {stats[segment.countKey]}
            </span>
            <span
              className={`mt-1 flex items-center gap-2 text-sm transition-colors duration-200 ${
                isActive ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {segment.dotClass ? (
                <span className={`h-2 w-2 rounded-full ${segment.dotClass}`} aria-hidden="true" />
              ) : null}
              {segment.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
