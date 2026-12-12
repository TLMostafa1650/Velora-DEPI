import { Copy, ExternalLink, LayoutTemplate, Mail, MessageCircle, Pencil, Plus, Search, Share2, Trash2, UserPlus, Users } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { FormEvent } from 'react'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { FormField } from '../../../components/forms/FormField'
import { Input } from '../../../components/forms/Input'
import { Select } from '../../../components/forms/Select'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Modal } from '../../../components/ui/Modal'
import { formatDateTime } from '../../../lib/date'
import { formatPercent } from '../../../lib/format'
import type { Guest, GuestInput, RsvpStatus } from '../../../types/guest'
import { EventScopePage } from '../../events/components/EventScopePage'
import type { ManagedEvent } from '../../events/types/managedEvent'
import { formatEventDate, formatTimeRange } from '../../events/utils/eventFormat'
import {
  addGuest,
  deleteGuest,
  findDuplicate,
  getGuestStats,
  invitationUrl,
  listGuests,
  mailtoUrl,
  setGuestStatus,
  updateGuest,
  whatsappUrl,
} from '../services/guests.service'

const STATUS_LABELS: Record<RsvpStatus, string> = { pending: 'Awaiting reply', accepted: 'Attending', declined: 'Not attending' }
const STATUS_STYLES: Record<RsvpStatus, string> = {
  pending: 'bg-gold-light text-forest',
  accepted: 'bg-forest-light text-forest',
  declined: 'bg-red-50 text-red-800',
}
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^\+?[\d\s().-]{6,20}$/

const EMPTY_FORM: GuestInput = { name: '', email: '', phone: '', status: 'pending' }

function inviteMessage(event: ManagedEvent, url: string, guestName?: string) {
  const greeting = guestName ? `Dear ${guestName}, you` : 'You'
  return `${greeting} are invited to ${event.title} on ${formatEventDate(event.date)} (${formatTimeRange(event.startTime, event.endTime)}) at ${event.location}. Please let us know if you can come: ${url}`
}

function GuestsTool({ event }: { event: ManagedEvent }) {
  const [guests, setGuests] = useState<Guest[]>(() => listGuests(event.id))
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | RsvpStatus>('all')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editing, setEditing] = useState<Guest | null>(null)
  const [form, setForm] = useState<GuestInput>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof GuestInput, string>>>({})
  const [toDelete, setToDelete] = useState<Guest | null>(null)
  const linkRef = useRef<HTMLInputElement>(null)

  const stats = getGuestStats(guests)
  const link = invitationUrl(event.id)
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
  const overCapacity = stats.accepted > event.maxGuests

  const query = search.trim().toLowerCase()
  const visible = guests.filter(
    (guest) =>
      (filter === 'all' || guest.status === filter) &&
      (!query || guest.name.toLowerCase().includes(query) || guest.email.toLowerCase().includes(query) || guest.phone.includes(query)),
  )

  function run(action: () => void) {
    try {
      setError(null)
      action()
      setGuests(listGuests(event.id))
      return true
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
      return false
    }
  }

  async function copy(text: string, message: string) {
    try {
      await navigator.clipboard.writeText(text)
      setNotice(message)
      setError(null)
    } catch {
      linkRef.current?.select()
      setNotice(null)
      setError('We could not copy automatically. The link is selected, so press Ctrl+C (or ⌘C) to copy it.')
    }
  }

  async function shareNative() {
    try {
      await navigator.share({ title: event.title, text: inviteMessage(event, link), url: link })
    } catch {
      /* the person closed the share sheet */
    }
  }

  function openForm(guest?: Guest) {
    setEditing(guest ?? null)
    setForm(guest ? { name: guest.name, email: guest.email, phone: guest.phone, status: guest.status } : EMPTY_FORM)
    setFormErrors({})
    setIsFormOpen(true)
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>) {
    submitEvent.preventDefault()
    const next: typeof formErrors = {}
    if (!form.name.trim()) next.name = 'Enter the guest’s name.'
    else if (findDuplicate(event.id, form.name, editing?.id)) next.name = 'A guest with this name is already on the list.'
    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address.'
    if (form.phone.trim() && !PHONE_PATTERN.test(form.phone.trim())) next.phone = 'Enter a valid phone number.'
    setFormErrors(next)
    if (Object.keys(next).length > 0) return

    const saved = run(() => {
      if (editing) updateGuest(editing.id, form)
      else addGuest(event.id, form)
    })
    if (saved) {
      setNotice(editing ? 'Guest updated.' : 'Guest added.')
      setIsFormOpen(false)
    }
  }

  const statCards = [
    { label: 'Total guests', value: String(stats.total), tone: 'text-ink' },
    { label: 'Attending', value: String(stats.accepted), tone: 'text-forest' },
    { label: 'Not attending', value: String(stats.declined), tone: 'text-red-800' },
    { label: 'Awaiting reply', value: String(stats.pending), tone: 'text-burgundy' },
    { label: 'Response rate', value: formatPercent(stats.responseRate), tone: 'text-ink' },
  ]

  return (
    <>
      {error && <ErrorMessage message={error} />}
      {notice && !error && <p role="status" className="rounded-xl border border-forest/20 bg-forest-light px-4 py-3 text-sm text-forest">{notice}</p>}

      <Card>
        <h2 className="font-display text-2xl font-semibold text-ink">Digital invitation</h2>
        <p className="mt-1 text-sm text-muted-dark">Share this link with your guests. They can see the event details and RSVP from any device.</p>
        <div className="mt-4 flex flex-col gap-3 lg:flex-row">
          <div className="min-w-0 flex-1">
            <label htmlFor="invitation-link" className="sr-only">Invitation link</label>
            <Input id="invitation-link" ref={linkRef} readOnly value={link} onFocus={(e) => e.currentTarget.select()} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void copy(link, 'Invitation link copied.')}><Copy className="h-4 w-4" aria-hidden="true" />Copy link</Button>
            <Link to={`/dashboard/events/${encodeURIComponent(event.id)}/invitation`} className={buttonStyles({ variant: 'secondary' })}><LayoutTemplate className="h-4 w-4" aria-hidden="true" />Customize design</Link>
            <a href={link} target="_blank" rel="noreferrer" className={buttonStyles({ variant: 'secondary' })}><ExternalLink className="h-4 w-4" aria-hidden="true" />Preview</a>
            <a href={whatsappUrl(inviteMessage(event, link))} target="_blank" rel="noreferrer" className={buttonStyles({ variant: 'secondary' })}><MessageCircle className="h-4 w-4" aria-hidden="true" />WhatsApp</a>
            <a href={mailtoUrl(`You’re invited: ${event.title}`, inviteMessage(event, link))} className={buttonStyles({ variant: 'secondary' })}><Mail className="h-4 w-4" aria-hidden="true" />Email</a>
            {canShare && <Button variant="secondary" onClick={() => void shareNative()}><Share2 className="h-4 w-4" aria-hidden="true" />Share…</Button>}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {statCards.map(({ label, value, tone }) => (
          <Card key={label} padding="sm" role="region" aria-label={label}>
            <p className="text-sm text-muted-dark">{label}</p>
            <p className={`mt-2 font-display text-3xl font-semibold ${tone}`}>{value}</p>
          </Card>
        ))}
      </div>

      <Card padding="sm">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium text-ink">Capacity</span>
          <span className="text-muted-dark">{stats.accepted} attending of {event.maxGuests.toLocaleString('en-US')} places</span>
        </div>
        <div
          role="progressbar"
          aria-label="Capacity used by attending guests"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.round(event.maxGuests ? (stats.accepted / event.maxGuests) * 100 : 0))}
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-champagne-light"
        >
          <div className={`h-full rounded-full ${overCapacity ? 'bg-red-700' : 'bg-forest'}`} style={{ width: `${event.maxGuests ? Math.min(100, (stats.accepted / event.maxGuests) * 100) : 0}%` }} />
        </div>
        {overCapacity && <p role="alert" className="mt-2 text-sm font-medium text-red-800">More guests are attending than the {event.maxGuests} places you set for this event.</p>}
      </Card>

      <Card>
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Guest list</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="sm:w-56">
              <label htmlFor="guest-search" className="sr-only">Search guests</label>
              <Input id="guest-search" icon={Search} type="search" placeholder="Search guests" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="sm:w-44">
              <label htmlFor="guest-filter" className="sr-only">Filter by response</label>
              <Select id="guest-filter" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
                <option value="all">All responses</option>
                <option value="accepted">Attending</option>
                <option value="declined">Not attending</option>
                <option value="pending">Awaiting reply</option>
              </Select>
            </div>
            <Button onClick={() => openForm()}><Plus className="h-4 w-4" aria-hidden="true" />Add guest</Button>
          </div>
        </div>

        {guests.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No guests yet"
            description="Add the people you want to invite, or share the invitation link and let guests RSVP themselves."
            action={<Button onClick={() => openForm()}><UserPlus className="h-4 w-4" aria-hidden="true" />Add your first guest</Button>}
          />
        ) : visible.length === 0 ? (
          <EmptyState icon={Search} title="No guests found" description="Try a different search or response filter." />
        ) : (
          <ul className="divide-y divide-champagne">
            {visible.map((guest) => {
              const personalLink = invitationUrl(event.id, guest.id)
              const message = inviteMessage(event, personalLink, guest.name)
              return (
                <li key={guest.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words font-semibold text-ink">{guest.name}</h3>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[guest.status]}`}>{STATUS_LABELS[guest.status]}</span>
                        {guest.source === 'rsvp' && <span className="rounded-full bg-champagne-light px-2.5 py-0.5 text-xs text-muted-dark">Replied via link</span>}
                      </div>
                      <p className="mt-0.5 break-all text-sm text-muted-dark">
                        {[guest.email, guest.phone].filter(Boolean).join(' · ') || 'No contact details'}
                        {guest.respondedAt && ` · Replied ${formatDateTime(guest.respondedAt)}`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="w-40">
                        <label htmlFor={`rsvp-${guest.id}`} className="sr-only">Response of {guest.name}</label>
                        <Select id={`rsvp-${guest.id}`} value={guest.status} onChange={(e) => run(() => setGuestStatus(guest.id, e.target.value as RsvpStatus))}>
                          <option value="pending">Awaiting reply</option>
                          <option value="accepted">Attending</option>
                          <option value="declined">Not attending</option>
                        </Select>
                      </div>
                      <Button size="sm" variant="secondary" onClick={() => void copy(personalLink, `Personal link for ${guest.name} copied.`)} aria-label={`Copy invitation link for ${guest.name}`}><Copy className="h-4 w-4" aria-hidden="true" />Link</Button>
                      {guest.phone && <a href={whatsappUrl(message, guest.phone)} target="_blank" rel="noreferrer" aria-label={`Send invitation to ${guest.name} on WhatsApp`} className={buttonStyles({ variant: 'secondary', size: 'sm' })}><MessageCircle className="h-4 w-4" aria-hidden="true" /></a>}
                      {guest.email && <a href={mailtoUrl(`You’re invited: ${event.title}`, message, guest.email)} aria-label={`Email invitation to ${guest.name}`} className={buttonStyles({ variant: 'secondary', size: 'sm' })}><Mail className="h-4 w-4" aria-hidden="true" /></a>}
                      <Button size="sm" variant="secondary" onClick={() => openForm(guest)} aria-label={`Edit ${guest.name}`}><Pencil className="h-4 w-4" aria-hidden="true" />Edit</Button>
                      <Button size="sm" variant="danger" onClick={() => setToDelete(guest)} aria-label={`Delete ${guest.name}`}><Trash2 className="h-4 w-4" aria-hidden="true" />Delete</Button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Modal
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editing ? 'Edit guest' : 'Add a guest'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button type="submit" form="guest-form">{editing ? 'Save changes' : 'Add guest'}</Button>
          </>
        }
      >
        <form id="guest-form" onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField label="Full name" error={formErrors.name}>
            {(field) => <Input {...field} value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} />}
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Email" optional error={formErrors.email}>
              {(field) => <Input {...field} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />}
            </FormField>
            <FormField label="Phone" optional error={formErrors.phone} hint="Include the country code for WhatsApp, e.g. +20…">
              {(field) => <Input {...field} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />}
            </FormField>
          </div>
          <FormField label="Response">
            {(field) => (
              <Select {...field} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as RsvpStatus })}>
                <option value="pending">Awaiting reply</option>
                <option value="accepted">Attending</option>
                <option value="declined">Not attending</option>
              </Select>
            )}
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        open={toDelete !== null}
        title="Remove this guest?"
        confirmLabel="Remove guest"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) run(() => deleteGuest(toDelete.id))
          setToDelete(null)
        }}
      >
        {toDelete?.name} will be removed from the guest list, along with their response.
      </ConfirmDialog>
    </>
  )
}

export function GuestsPage() {
  return (
    <EventScopePage title="Guest management" description="Invite guests, share your invitation and track who is coming.">
      {(event) => <GuestsTool event={event} />}
    </EventScopePage>
  )
}
