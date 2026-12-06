import { Info, Pencil, Trash2 } from 'lucide-react'
import type { ScheduleItem, ScheduleItemState } from '../types/schedule'
import { formatTime, formatTimeRange } from '../utils/eventFormat'
import type { ScheduleEntry } from '../utils/scheduleStatus'

interface ScheduleItemRowProps {
  entry: ScheduleEntry
  isLast: boolean
  onEdit: (item: ScheduleItem) => void
  onRemove: (item: ScheduleItem) => void
}

const STATE_STYLES: Record<
  ScheduleItemState,
  { dot: string; title: string; time: string; srLabel: string }
> = {
  upcoming: {
    dot: 'border-2 border-slate-400 bg-white',
    title: 'text-slate-900',
    time: 'text-slate-600',
    srLabel: 'Upcoming. ',
  },
  current: {
    dot: 'bg-emerald-500 motion-safe:animate-pulse',
    title: 'text-slate-900',
    time: 'text-slate-600',
    srLabel: '',
  },
  done: {
    dot: 'bg-slate-400',
    title: 'text-slate-500',
    time: 'text-slate-500',
    srLabel: 'Finished. ',
  },
}

const actionFocus =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2'

export function ScheduleItemRow({ entry, isLast, onEdit, onRemove }: ScheduleItemRowProps) {
  const { item, state, outsideEventHours } = entry
  const style = STATE_STYLES[state]
  const timeText = item.endTime
    ? formatTimeRange(item.startTime, item.endTime)
    : formatTime(item.startTime)

  return (
    <li aria-current={state === 'current' ? 'time' : undefined} className="flex gap-4">
      {/* The rail: a dot, plus a line down to the next item. */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <span className={`mt-1.5 h-3 w-3 shrink-0 rounded-full ${style.dot}`} />
        {isLast ? null : <span className="mt-1 w-px flex-1 bg-slate-200" />}
      </div>

      <div className={`min-w-0 flex-1 ${isLast ? '' : 'pb-6'}`}>
        <div className="flex flex-wrap items-center gap-2">
          <p className={`text-sm font-medium tabular-nums ${style.time}`}>{timeText}</p>

          {state === 'current' ? (
            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
              Now
            </span>
          ) : null}

          {outsideEventHours ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
              <Info className="h-3 w-3" aria-hidden="true" />
              Outside event hours
            </span>
          ) : null}
        </div>

        <h3 className={`mt-1 break-words font-semibold ${style.title}`}>
          <span className="sr-only">{style.srLabel}</span>
          {item.title}
        </h3>

        {item.description ? (
          <p className="mt-1 max-w-prose whitespace-pre-line break-words text-sm text-slate-600">
            {item.description}
          </p>
        ) : null}

        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            className={`inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-600 hover:text-slate-900 ${actionFocus}`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remove ${item.title}`}
            className={`inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-600 hover:text-red-600 ${actionFocus}`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}