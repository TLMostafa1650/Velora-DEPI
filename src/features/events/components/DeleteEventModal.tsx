import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, SyntheticEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui/Button'

interface DeleteEventModalProps {
  eventTitle: string
  isDeleting: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function DeleteEventModal({
  eventTitle,
  isDeleting,
  error,
  onConfirm,
  onCancel,
}: DeleteEventModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // Captured at first render, before the dialog moves focus. Restored on unmount.
  const [previouslyFocused] = useState<HTMLElement | null>(() =>
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  )

  useEffect(() => {
    const dialog = dialogRef.current
    // showModal() focuses the first focusable element, which is the Cancel button.
    if (dialog && !dialog.open) dialog.showModal()

    return () => {
      previouslyFocused?.focus()
    }
  }, [previouslyFocused])

  // Fired by the Esc key. We stop the browser closing the dialog itself,
  // because the parent decides (it unmounts this component).
  function handleDialogCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault()
    if (!isDeleting) onCancel()
  }

  // A click on the dialog element itself (not its content) is a click on the backdrop.
  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget && !isDeleting) onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-event-title"
      aria-describedby="delete-event-description"
      onCancel={handleDialogCancel}
      onClick={handleDialogClick}
      className="w-[calc(100%-2rem)] max-w-md animate-dialog-in rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:animate-fade-in backdrop:bg-slate-900/50"
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="delete-event-title" className="text-lg font-semibold text-slate-900">
              Delete this event?
            </h2>
            <p id="delete-event-description" className="mt-1 break-words text-sm text-slate-600">
              “{eventTitle}” will be permanently removed. This can’t be undone.
            </p>
          </div>
        </div>

        {error ? (
          <p role="alert" className="mt-4 animate-fade-in text-sm font-medium text-red-600">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm} isLoading={isDeleting}>
            {isDeleting ? 'Deleting…' : 'Delete event'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
