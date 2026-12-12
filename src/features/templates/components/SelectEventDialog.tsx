import { CalendarPlus, LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { FormField } from '../../../components/forms/FormField'
import { Select } from '../../../components/forms/Select'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Modal } from '../../../components/ui/Modal'
import { useAuth } from '../../auth/hooks/useAuth'
import { useMyEvents } from '../../events/hooks/useMyEvents'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { formatEventDate } from '../../events/utils/eventFormat'
import { getTemplate } from '../registry'
import { editorPath } from '../utils/paths'

interface SelectEventDialogProps {
  templateId: string | null
  /** Where to return after logging in, so the choice is not lost. */
  returnTo: string
  onClose: () => void
}

/** Asks which event a chosen template is for (or asks the person to log in or create an event first). */
export function SelectEventDialog({ templateId, returnTo, onClose }: SelectEventDialogProps) {
  const { user, status } = useAuth()
  const template = getTemplate(templateId)
  if (!template) return null
  const [pathname, search = ''] = returnTo.split('?')
  const from = { pathname, search: search ? `?${search}` : '' }

  if (status === 'unauthenticated' || (status !== 'loading' && !user)) {
    return (
      <Modal
        open
        onClose={onClose}
        title="Log in to customize"
        description={`Sign in to personalize the ${template.name} template for your event.`}
        size="sm"
        footer={
          <>
            <Link to="/register" state={{ from }} className={buttonStyles({ variant: 'secondary' })}>Create account</Link>
            <Link to="/login" state={{ from }} className={buttonStyles()}><LogIn className="h-4 w-4" aria-hidden="true" />Log in</Link>
          </>
        }
      >
        <p className="text-sm text-muted-dark">Your invitation is saved to your event, so you need an account to keep it.</p>
      </Modal>
    )
  }

  return <ChooseEvent templateId={template.id} onClose={onClose} />
}

function ChooseEvent({ templateId, onClose }: { templateId: string; onClose: () => void }) {
  const navigate = useNavigate()
  const template = getTemplate(templateId)!
  const { events, isLoading, error } = useMyEvents()
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  const [chosen, setChosen] = useState('')
  const matching = sorted.find((event) => event.category === template.eventType)
  const eventId = chosen || matching?.id || sorted[0]?.id || ''

  return (
    <Modal
      open
      onClose={onClose}
      title="Which event is this for?"
      description={`Your ${template.name} invitation is saved with the event you choose.`}
      size="sm"
      footer={
        sorted.length > 0 ? (
          <>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button onClick={() => navigate(editorPath(eventId, template.id))}>Continue to editor</Button>
          </>
        ) : undefined
      }
    >
      {isLoading ? (
        <LoadingState label="Loading your events…" />
      ) : error ? (
        <p role="alert" className="text-sm text-red-800">{error}</p>
      ) : sorted.length === 0 ? (
        <div className="text-center">
          <p className="text-sm text-muted-dark">Create an event first, then come back to design its invitation.</p>
          <Link to="/dashboard/events/new" className={`${buttonStyles()} mt-4`}><CalendarPlus className="h-4 w-4" aria-hidden="true" />Create an event</Link>
        </div>
      ) : (
        <FormField label="Event">
          {(field) => (
            <Select {...field} value={eventId} onChange={(e) => setChosen(e.target.value)}>
              {sorted.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title} · {CATEGORY_LABELS[event.category]} · {formatEventDate(event.date)}
                </option>
              ))}
            </Select>
          )}
        </FormField>
      )}
    </Modal>
  )
}
