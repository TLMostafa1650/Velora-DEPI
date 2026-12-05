import { useRef, useState } from 'react'
import { deleteEvent } from '../services/myEvents.service'

interface UseDeleteEventOptions {
  eventId: string
  /** Called after the event was removed from storage. Usually a navigation. */
  onDeleted: () => void
}

export function useDeleteEvent({ eventId, onDeleted }: UseDeleteEventOptions) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  // A ref updates instantly, so a very fast double click cannot start two deletes.
  const deleteInFlight = useRef(false)

  function openConfirm() {
    setDeleteError(null)
    setIsConfirmOpen(true)
  }

  function closeConfirm() {
    // Closing is not allowed while a delete is running.
    if (!deleteInFlight.current) setIsConfirmOpen(false)
  }

  async function confirmDelete() {
    if (deleteInFlight.current) return

    deleteInFlight.current = true
    setIsDeleting(true)
    setDeleteError(null)

    try {
      await deleteEvent(eventId)
    } catch (caught) {
      setDeleteError(
        caught instanceof Error
          ? caught.message
          : 'We could not delete this event. Please try again.',
      )
      deleteInFlight.current = false
      setIsDeleting(false)
      return
    }

    // Success: the page is about to be replaced by onDeleted(), so we deliberately
    // keep isDeleting true. The buttons stay disabled until the redirect happens.
    onDeleted()
  }

  return { isConfirmOpen, isDeleting, deleteError, openConfirm, closeConfirm, confirmDelete }
}