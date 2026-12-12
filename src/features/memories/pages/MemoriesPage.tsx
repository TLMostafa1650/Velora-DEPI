import { Heart, ImagePlus, Images, Loader2, MessageSquareHeart, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Textarea } from '../../../components/forms/Textarea'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Modal } from '../../../components/ui/Modal'
import { formatDate, isValidISODate } from '../../../lib/date'
import type { GuestMessage, Memory } from '../../../types/memory'
import { EventScopePage } from '../../events/components/EventScopePage'
import type { ManagedEvent } from '../../events/types/managedEvent'
import { processCoverImage } from '../../events/utils/imageUpload'
import {
  addGuestMessage,
  addMemory,
  deleteGuestMessage,
  deleteMemory,
  listGuestMessages,
  listMemories,
  updateMemory,
} from '../services/memories.service'

type Tab = 'memories' | 'guestbook'

interface MemoryForm {
  title: string
  description: string
  imageUrl: string
  date: string
}

const showDate = (value: string) => (isValidISODate(value) ? formatDate(value) : value)

function MemoriesTool({ event }: { event: ManagedEvent }) {
  const [tab, setTab] = useState<Tab>('memories')
  const [memories, setMemories] = useState<Memory[]>(() => listMemories(event.id))
  const [messages, setMessages] = useState<GuestMessage[]>(() => listGuestMessages(event.id))
  const [error, setError] = useState<string | null>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<Memory | null>(null)
  const [form, setForm] = useState<MemoryForm>({ title: '', description: '', imageUrl: '', date: event.date })
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof MemoryForm, string>>>({})
  const [imageError, setImageError] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const [viewing, setViewing] = useState<Memory | null>(null)
  const [memoryToDelete, setMemoryToDelete] = useState<Memory | null>(null)
  const [messageToDelete, setMessageToDelete] = useState<GuestMessage | null>(null)

  const [guestName, setGuestName] = useState('')
  const [messageText, setMessageText] = useState('')
  const [messageErrors, setMessageErrors] = useState<{ name?: string; message?: string }>({})

  function run(action: () => void) {
    try {
      setError(null)
      action()
      setMemories(listMemories(event.id))
      setMessages(listGuestMessages(event.id))
      return true
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
      return false
    }
  }

  function openForm(memory?: Memory) {
    setEditing(memory ?? null)
    setForm(memory ? { title: memory.title, description: memory.description, imageUrl: memory.imageUrl, date: memory.date } : { title: '', description: '', imageUrl: '', date: event.date })
    setFormErrors({})
    setImageError(null)
    setIsFormOpen(true)
  }

  async function handleFile(changeEvent: ChangeEvent<HTMLInputElement>) {
    const input = changeEvent.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return
    setImageError(null)
    setIsProcessing(true)
    // Photos are kept in the browser, so they are resized to stay small.
    const result = await processCoverImage(file, { maxDimension: 1024, maxLength: 250_000 })
    setIsProcessing(false)
    if (result.ok) setForm((current) => ({ ...current, imageUrl: result.dataUrl }))
    else setImageError(result.message)
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const next: typeof formErrors = {}
    if (!form.title.trim()) next.title = 'Give this memory a title.'
    if (!form.date || !isValidISODate(form.date)) next.date = 'Choose a valid date.'
    if (!form.imageUrl && !form.description.trim()) next.description = 'Add a photo or write a few words.'
    setFormErrors(next)
    if (Object.keys(next).length > 0 || isProcessing) return

    const saved = run(() => {
      if (editing) updateMemory(editing.id, form)
      else addMemory(event.id, form)
    })
    if (saved) setIsFormOpen(false)
  }

  function handleMessage(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const next: typeof messageErrors = {}
    if (!guestName.trim()) next.name = 'Enter the guest’s name.'
    if (!messageText.trim()) next.message = 'Write a message.'
    setMessageErrors(next)
    if (Object.keys(next).length > 0) return
    if (run(() => addGuestMessage(event.id, guestName, messageText))) {
      setGuestName('')
      setMessageText('')
    }
  }

  const tabClass = (active: boolean) =>
    `rounded-full px-5 py-2 text-sm font-medium transition-colors ${active ? 'bg-forest text-ivory' : 'text-ink hover:bg-champagne-light'}`

  return (
    <>
      {error && <ErrorMessage message={error} />}

      <div role="tablist" aria-label="Memories sections" className="flex flex-wrap gap-2">
        <button type="button" role="tab" id="tab-memories" aria-selected={tab === 'memories'} aria-controls="panel-memories" className={tabClass(tab === 'memories')} onClick={() => setTab('memories')}>
          Photo gallery ({memories.length})
        </button>
        <button type="button" role="tab" id="tab-guestbook" aria-selected={tab === 'guestbook'} aria-controls="panel-guestbook" className={tabClass(tab === 'guestbook')} onClick={() => setTab('guestbook')}>
          Guestbook ({messages.length})
        </button>
      </div>

      {tab === 'memories' && (
        <section id="panel-memories" role="tabpanel" aria-labelledby="tab-memories" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-ink">Event memories</h2>
            <Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" />Add memory</Button>
          </div>

          {memories.length === 0 ? (
            <Card>
              <EmptyState icon={Images} title="No memories yet" description="Save photos and little moments from your event so you can look back on them." action={<Button onClick={() => openForm()}>Add your first memory</Button>} />
            </Card>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {memories.map((memory) => (
                <li key={memory.id}>
                  <Card padding="none" className="h-full overflow-hidden">
                    {memory.imageUrl ? (
                      <button type="button" onClick={() => setViewing(memory)} aria-label={`View photo: ${memory.title}`} className="block w-full">
                        <img src={memory.imageUrl} alt={memory.title} loading="lazy" className="h-52 w-full object-cover transition-opacity hover:opacity-90" />
                      </button>
                    ) : (
                      <div className="flex h-52 items-center justify-center bg-champagne-light text-muted"><Heart className="h-10 w-10" aria-hidden="true" /></div>
                    )}
                    <div className="space-y-2 p-5">
                      <h3 className="break-words font-semibold text-ink">{memory.title}</h3>
                      {memory.description && <p className="whitespace-pre-line break-words text-sm text-muted-dark">{memory.description}</p>}
                      <p className="text-xs text-muted">{showDate(memory.date)}</p>
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" variant="secondary" onClick={() => openForm(memory)} aria-label={`Edit ${memory.title}`}><Pencil className="h-4 w-4" aria-hidden="true" />Edit</Button>
                        <Button size="sm" variant="danger" onClick={() => setMemoryToDelete(memory)} aria-label={`Delete ${memory.title}`}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</Button>
                      </div>
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === 'guestbook' && (
        <section id="panel-guestbook" role="tabpanel" aria-labelledby="tab-guestbook" className="space-y-5">
          <Card>
            <h2 className="font-display text-2xl font-semibold text-ink">Guest messages</h2>
            <p className="mt-1 text-sm text-muted-dark">Guests can leave a note when they reply to your invitation. You can also add a message yourself.</p>
            <form onSubmit={handleMessage} noValidate className="mt-5 grid gap-4">
              <FormField label="Guest name" error={messageErrors.name}>
                {(field) => <Input {...field} value={guestName} maxLength={80} onChange={(e) => setGuestName(e.target.value)} />}
              </FormField>
              <FormField label="Message" error={messageErrors.message}>
                {(field) => <Textarea {...field} rows={3} maxLength={500} value={messageText} onChange={(e) => setMessageText(e.target.value)} />}
              </FormField>
              <div><Button type="submit">Add message</Button></div>
            </form>
          </Card>

          {messages.length === 0 ? (
            <Card>
              <EmptyState icon={MessageSquareHeart} title="No messages yet" description="Kind words from your guests will appear here." />
            </Card>
          ) : (
            <ul className="space-y-4">
              {messages.map((item) => (
                <li key={item.id}>
                  <Card padding="sm" className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-ink">{item.guestName}</h3>
                      <p className="mt-1 whitespace-pre-line break-words text-muted-dark">{item.message}</p>
                      <p className="mt-2 text-xs text-muted">{showDate(item.date)}</p>
                    </div>
                    <Button size="sm" variant="danger" onClick={() => setMessageToDelete(item)} aria-label={`Delete message from ${item.guestName}`}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</Button>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editing ? 'Edit memory' : 'Add a memory'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="memory-form" disabled={isProcessing}>{editing ? 'Save changes' : 'Add memory'}</Button>
          </>
        }
      >
        <form id="memory-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="Title" error={formErrors.title}>
            {(field) => <Input {...field} value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} />}
          </FormField>
          <FormField label="Description" optional error={formErrors.description}>
            {(field) => <Textarea {...field} rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />}
          </FormField>
          <FormField label="Date" error={formErrors.date}>
            {(field) => <Input {...field} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />}
          </FormField>

          <div>
            <p className="mb-1.5 text-sm font-medium text-ink">Photo <span className="font-normal text-muted-dark">(optional)</span></p>
            {form.imageUrl && <img src={form.imageUrl} alt="Selected memory preview" className="mb-3 max-h-48 w-full rounded-xl object-cover" />}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose a photo" onChange={(e) => void handleFile(e)} />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={isProcessing}>
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
                {form.imageUrl ? 'Replace photo' : 'Upload photo'}
              </Button>
              {form.imageUrl && <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ ...form, imageUrl: '' })}>Remove photo</Button>}
            </div>
            {imageError && <p role="alert" className="mt-2 text-sm text-red-800">{imageError}</p>}
          </div>
        </form>
      </Modal>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} title={viewing?.title ?? ''} description={viewing ? showDate(viewing.date) : undefined} size="lg">
        {viewing && (
          <>
            <img src={viewing.imageUrl} alt={viewing.title} className="max-h-[60vh] w-full rounded-xl object-contain" />
            {viewing.description && <p className="mt-4 whitespace-pre-line text-sm text-muted-dark">{viewing.description}</p>}
          </>
        )}
      </Modal>

      <ConfirmDialog
        open={memoryToDelete !== null}
        title="Delete this memory?"
        onCancel={() => setMemoryToDelete(null)}
        onConfirm={() => {
          if (memoryToDelete) run(() => deleteMemory(memoryToDelete.id))
          setMemoryToDelete(null)
        }}
      >
        “{memoryToDelete?.title}” and its photo will be removed. This cannot be undone.
      </ConfirmDialog>

      <ConfirmDialog
        open={messageToDelete !== null}
        title="Delete this message?"
        onCancel={() => setMessageToDelete(null)}
        onConfirm={() => {
          if (messageToDelete) run(() => deleteGuestMessage(messageToDelete.id))
          setMessageToDelete(null)
        }}
      >
        The message from {messageToDelete?.guestName} will be removed from your guestbook.
      </ConfirmDialog>
    </>
  )
}

export function MemoriesPage() {
  return (
    <EventScopePage title="Memories & guestbook" description="Keep the photos, moments and kind words from your event in one place.">
      {(event) => <MemoriesTool event={event} />}
    </EventScopePage>
  )
}
