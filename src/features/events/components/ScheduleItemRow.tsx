import { Info, Pencil, Trash2 } from 'lucide-react'
import type { ScheduleItem, ScheduleItemState } from '../types/schedule'
import { formatTime, formatTimeRange } from '../utils/eventFormat'
import { staggerStyle } from '../utils/motion'
import type { ScheduleEntry } from '../utils/scheduleStatus'

interface ScheduleItemRowProps {
  entry: ScheduleEntry
  /** Position in the list, used to stagger the entrance. */
  index: number
  isLast: boolean
  onEdit: (item: ScheduleItem) => void
  onRemove: (item: ScheduleItem) => void
}

const STATE_STYLES: Record<
  ScheduleItemState,
  { dot: string; line: string; panel: string; title: string; time: string; srLabel: string }
> = {
  upcoming: {
    dot: 'border-2 border-champagne-dark bg-white',
    line: 'bg-champagne',
    panel: 'hover:bg-champagne-light',
    title: 'text-ink',
    time: 'text-muted-dark',
    srLabel: 'Upcoming. ',
  },
  current: {
    dot: 'bg-emerald-500 ring-4 ring-emerald-100 motion-safe:animate-pulse',
    line: 'bg-champagne',
    panel: 'bg-emerald-50/70 ring-1 ring-inset ring-emerald-600/15',
    title: 'text-ink',
    time: 'text-emerald-800',
    srLabel: '',
  },
  done: {
    dot: 'bg-champagne',
    line: 'bg-champagne',
    panel: 'hover:bg-champagne-light',
    title: 'text-muted-dark',
    time: 'text-muted-dark',
    srLabel: 'Finished. ',
  },
}

const actionBase =
  'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-muted-dark transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy focus-visible:ring-offset-2'

export function ScheduleItemRow({ entry, index, isLast, onEdit, onRemove }: ScheduleItemRowProps) {
  const { item, state, outsideEventHours } = entry
  const style = STATE_STYLES[state]
  const timeText = item.endTime
    ? formatTimeRange(item.startTime, item.endTime)
    : formatTime(item.startTime)

  return (
    <li
      aria-current={state === 'current' ? 'time' : undefined}
      className="flex animate-fade-up gap-4"
      style={staggerStyle(index)}
    >
      {/* The rail: a dot, plus a line down to the next item. */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <span
          className={`mt-3 h-3 w-3 shrink-0 rounded-full transition-colors duration-300 ${style.dot}`}
        />
        {isLast ? null : (
          <span className={`mt-1 w-px flex-1 transition-colors duration-300 ${style.line}`} />
        )}
      </div>

      <div
        className={`min-w-0 flex-1 rounded-xl px-3 py-2 transition-colors duration-200 ${
          isLast ? '' : 'mb-3'
        } ${style.panel}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <p className={`text-sm font-medium tabular-nums ${style.time}`}>{timeText}</p>

          {state === 'current' ? (
            <span className="inline-flex animate-fade-in items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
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
          <p className="mt-1 max-w-prose whitespace-pre-line break-words text-sm text-muted-dark">
            {item.description}
          </p>
        ) : null}

        <div className="-ml-2 mt-2 flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.title}`}
            className={`${actionBase} hover:bg-champagne hover:text-ink active:bg-champagne`}
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onRemove(item)}
            aria-label={`Remove ${item.title}`}
            className={`${actionBase} hover:bg-red-50 hover:text-red-600 active:bg-red-100`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove
          </button>
        </div>
      </div>
    </li>
  )
}
