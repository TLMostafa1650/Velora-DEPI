import { useEffect, useRef, useState } from 'react'
import { CalendarClock, Plus } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { useEventSchedule } from '../hooks/useEventSchedule'
import type { ManagedEvent } from '../types/managedEvent'
import type { ScheduleItem, ScheduleItemInput } from '../types/schedule'
import { EMPTY_SCHEDULE_FORM_VALUES, scheduleItemToFormValues } from '../utils/scheduleMapping'
import { buildScheduleEntries } from '../utils/scheduleStatus'
import { MAX_SCHEDULE_ITEMS } from '../utils/validateScheduleItem'
import { Notice } from './Notice'
import { ScheduleItemDialog } from './ScheduleItemDialog'
import { ScheduleItemRow } from './ScheduleItemRow'

interface ScheduleTimelineProps {
  event: ManagedEvent
  /** The details page's clock, so "Now" moves in sync with the badge and countdown. */
  now: Date
}

type DialogState = { mode: 'add' } | { mode: 'edit'; item: ScheduleItem } | null

export function ScheduleTimeline({ event, now }: ScheduleTimelineProps) {
  const { schedule, notice, saveItem, removeItem, dismissNotice } = useEventSchedule(event)
  const [dialog, setDialog] = useState<DialogState>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shouldFocusHeading = useRef(false)

  // After adding the first item, the empty-state button is gone, so move focus to the
  // heading. No dependency array on purpose: it runs after every render but only acts
  // when the flag is raised (the dialog's own cleanup runs first, then this).
  useEffect(() => {
    if (shouldFocusHeading.current) {
      shouldFocusHeading.current = false
      headingRef.current?.focus()
    }
  })

  const entries = buildScheduleEntries(schedule, event, now)
  const isFull = schedule.length >= MAX_SCHEDULE_ITEMS

  async function handleDialogSubmit(input: ScheduleItemInput) {
    const editingId = dialog?.mode === 'edit' ? dialog.item.id : null
    const wasEmpty = schedule.length === 0

    await saveItem(editingId, input)

    if (wasEmpty) shouldFocusHeading.current = true
    setDialog(null)
  }

  async function handleRemove(item: ScheduleItem) {
    const removed = await removeItem(item)
    // The removed row's buttons are gone, so keep keyboard users in this section.
    if (removed) headingRef.current?.focus()
  }

  const addButton = (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Button
        variant="secondary"
        onClick={() => setDialog({ mode: 'add' })}
        disabled={isFull}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add schedule item
      </Button>
      {isFull ? (
        <p className="text-sm text-muted-dark">
          You've reached the limit of {MAX_SCHEDULE_ITEMS} items.
        </p>
      ) : null}
    </div>
  )

  return (
    <section
      aria-labelledby="event-schedule"
      className="rounded-2xl border border-champagne bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="event-schedule"
            ref={headingRef}
            tabIndex={-1}
            className="text-lg font-semibold text-ink focus:outline-none"
          >
            Schedule
          </h2>
          <p className="mt-1 text-sm text-muted-dark">
            {schedule.length === 0
              ? 'What happens, and when.'
              : `${schedule.length} ${schedule.length === 1 ? 'item' : 'items'}, in time order`}
          </p>
        </div>
        {schedule.length > 0 ? addButton : null}
      </div>

      {notice ? (
        <div className="mt-4">
          <Notice variant={notice.variant} onDismiss={dismissNotice}>
            {notice.message}
          </Notice>
        </div>
      ) : null}

      {entries.length === 0 ? (
        <div className="mt-6 flex animate-fade-in flex-col items-center rounded-xl border border-dashed border-champagne-dark bg-champagne-light/50 px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-muted-dark shadow-sm ring-8 ring-champagne-light">
            <CalendarClock className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-5 font-semibold text-ink">No schedule yet</p>
          <p className="mt-1.5 max-w-sm text-sm text-muted-dark">
            Add the moments guests should know about, like arrival, dinner or speeches.
          </p>
          <div className="mt-6">{addButton}</div>
        </div>
      ) : (
        <ol className="mt-6">
          {entries.map((entry, index) => (
            <ScheduleItemRow
              key={entry.item.id}
              entry={entry}
              index={index}
              isLast={index === entries.length - 1}
              onEdit={(item) => setDialog({ mode: 'edit', item })}
              onRemove={(item) => {
                void handleRemove(item)
              }}
            />
          ))}
        </ol>
      )}

      {dialog ? (
        <ScheduleItemDialog
          key={dialog.mode === 'edit' ? dialog.item.id : 'new'}
          heading={dialog.mode === 'edit' ? 'Edit schedule item' : 'Add schedule item'}
          submitLabel={dialog.mode === 'edit' ? 'Save changes' : 'Add schedule item'}
          initialValues={
            dialog.mode === 'edit'
              ? scheduleItemToFormValues(dialog.item)
              : EMPTY_SCHEDULE_FORM_VALUES
          }
          eventWindow={{ startTime: event.startTime, endTime: event.endTime }}
          onSubmit={handleDialogSubmit}
          onCancel={() => setDialog(null)}
        />
      ) : null}
    </section>
  )
}
