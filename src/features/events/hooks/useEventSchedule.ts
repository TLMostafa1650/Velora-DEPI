import { useRef, useState } from 'react'
import {
  addScheduleItem,
  deleteScheduleItem,
  updateScheduleItem,
} from '../services/myEvents.service'
import type { ManagedEvent } from '../types/managedEvent'
import type { ScheduleItem, ScheduleItemInput } from '../types/schedule'

export interface ScheduleNotice {
  variant: 'success' | 'error'
  message: string
}

export function useEventSchedule(event: ManagedEvent) {
  const eventId = event.id
  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => event.schedule ?? [])
  const [notice, setNotice] = useState<ScheduleNotice | null>(null)
  // A ref updates instantly, so a very fast double click cannot start two removals.
  const removeInFlight = useRef(false)

  /** Adds a new item, or updates one when `itemId` is given. Throws on failure. */
  async function saveItem(itemId: string | null, input: ScheduleItemInput): Promise<void> {
    const updated = itemId
      ? await updateScheduleItem(eventId, itemId, input)
      : await addScheduleItem(eventId, input)

    setSchedule(updated.schedule ?? [])
    setNotice({
      variant: 'success',
      message: itemId ? 'Schedule item updated' : 'Schedule item added',
    })
  }

  /** Removes an item immediately. Returns true if it was removed. */
  async function removeItem(item: ScheduleItem): Promise<boolean> {
    if (removeInFlight.current) return false
    removeInFlight.current = true

    try {
      const updated = await deleteScheduleItem(eventId, item.id)
      setSchedule(updated.schedule ?? [])
      setNotice({ variant: 'success', message: 'Schedule item removed' })
      return true
    } catch (caught) {
      setNotice({
        variant: 'error',
        message:
          caught instanceof Error
            ? caught.message
            : 'We could not remove this item. Please try again.',
      })
      return false
    } finally {
      removeInFlight.current = false
    }
  }

  function dismissNotice() {
    setNotice(null)
  }

  return { schedule, notice, saveItem, removeItem, dismissNotice }
}