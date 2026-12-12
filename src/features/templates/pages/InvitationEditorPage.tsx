import { ArrowLeft, CalendarX, CircleCheck, ExternalLink, RotateCcw, Save, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useBlocker, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useMyEvent } from '../../events/hooks/useMyEvent'
import type { ManagedEvent } from '../../events/types/managedEvent'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { InvitationForm } from '../components/InvitationForm'
import { TemplateStage } from '../components/TemplateStage'
import { defaultTemplateFor, getTemplate, templates } from '../registry'
import { getDesign, saveDesign } from '../services/invitationDesign.service'
import type { InvitationData, InvitationField } from '../types'
import { missingFields, prefillFromEvent, switchTemplateData } from '../utils/prefill'

function Editor({ event }: { event: ManagedEvent }) {
  const [params, setParams] = useSearchParams()

  const [saved, setSaved] = useState(() => getDesign(event.id))
  const requested = getTemplate(params.get('template'))
  const initialTemplate = requested ?? getTemplate(saved?.templateId) ?? defaultTemplateFor(event.category)

  const [templateId, setTemplateId] = useState(initialTemplate.id)
  const [data, setData] = useState<InvitationData>(() => {
    const base = saved?.data ?? prefillFromEvent(event, initialTemplate)
    // Opening a different template than the saved one keeps the text but fits the color.
    const savedTemplate = getTemplate(saved?.templateId)
    return saved && savedTemplate && savedTemplate.id !== initialTemplate.id ? switchTemplateData(base, savedTemplate, initialTemplate) : base
  })
  const [errors, setErrors] = useState<Partial<Record<InvitationField, string>>>({})
  const [error, setError] = useState<string | null>(null)
  const [justSaved, setJustSaved] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)

  const template = getTemplate(templateId) ?? initialTemplate
  const dirty = !saved || saved.templateId !== templateId || JSON.stringify(saved.data) !== JSON.stringify(data)

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function switchTo(nextId: string) {
    const next = getTemplate(nextId)
    if (!next || next.id === template.id) return
    setData((current) => switchTemplateData(current, template, next))
    setTemplateId(next.id)
    setErrors({})
    setJustSaved(false)
    setParams({ template: next.id }, { replace: true })
  }

  function update(next: InvitationData) {
    setData(next)
    setJustSaved(false)
    setErrors((current) => (Object.keys(current).length ? {} : current))
  }

  function handleSave() {
    const missing = missingFields(data, template)
    if (missing.length > 0) {
      setErrors(Object.fromEntries(missing.map((field) => [field, 'This is needed for the invitation.'])))
      setError('Please fill in the highlighted fields.')
      return
    }
    try {
      setError(null)
      setSaved(saveDesign(event.id, template.id, data))
      setJustSaved(true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not save your design.')
    }
  }

  return (
    <>
      <PageHeader
        title="Customize your invitation"
        description={`Design the invitation for “${event.title}” (${CATEGORY_LABELS[event.category]}). Changes appear in the preview as you type.`}
        actions={
          <>
            <Link to="/dashboard/templates" className={buttonStyles({ variant: 'secondary' })}><ArrowLeft className="h-4 w-4" aria-hidden="true" />All templates</Link>
            <Button onClick={handleSave}><Save className="h-4 w-4" aria-hidden="true" />{dirty ? 'Save design' : 'Saved'}</Button>
          </>
        }
      />

      {error && <ErrorMessage className="mb-4" message={error} />}
      {justSaved && !dirty && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-forest/20 bg-forest-light px-4 py-3 text-sm text-forest">
          <span className="inline-flex items-center gap-2 font-semibold"><CircleCheck className="h-4 w-4" aria-hidden="true" />Your invitation design is saved.</span>
          <Link to={`/dashboard/guests?eventId=${encodeURIComponent(event.id)}`} className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"><Send className="h-4 w-4" aria-hidden="true" />Share it with guests</Link>
          <a href={`/invitation/${encodeURIComponent(event.id)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"><ExternalLink className="h-4 w-4" aria-hidden="true" />Open public page</a>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="order-2 space-y-6 lg:order-1">
          <Card>
            <h2 className="font-display text-2xl font-semibold text-ink">Template</h2>
            <p className="mt-1 text-sm text-muted-dark">Switch any time. What you typed stays.</p>
            <div role="radiogroup" aria-label="Template" className="mt-4 flex flex-wrap gap-2">
              {templates.map((item) => {
                const active = item.id === template.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => switchTo(item.id)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition duration-200 motion-safe:hover:-translate-y-0.5 ${active ? 'border-forest bg-forest text-ivory' : 'border-champagne-dark bg-white text-ink hover:border-burgundy hover:text-burgundy'}`}
                  >
                    {item.name}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-ink">Your details</h2>
              <Button size="sm" variant="secondary" onClick={() => setConfirmReset(true)}><RotateCcw className="h-4 w-4" aria-hidden="true" />Reset to event details</Button>
            </div>
            <InvitationForm data={data} fields={template.fields} required={template.required} errors={errors} onChange={update} />
          </Card>
        </div>

        <aside aria-label="Live preview" className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-24">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full rounded-full bg-burgundy opacity-60 motion-safe:animate-ping" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-burgundy" /></span>
              Live preview
              {dirty && <span className="ml-auto rounded-full bg-gold-light px-2.5 py-0.5 text-xs font-medium text-forest">Unsaved changes</span>}
            </p>
            <div className="rounded-3xl bg-champagne-light px-4 py-8 shadow-soft">
              <TemplateStage template={template} data={data} scale={1.1} />
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset to event details?"
        confirmLabel="Reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setData(prefillFromEvent(event, template))
          setErrors({})
          setJustSaved(false)
          setConfirmReset(false)
        }}
      >
        Your text and photo will be replaced with the details from the event. You can still leave without saving.
      </ConfirmDialog>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        confirmLabel="Leave"
        onCancel={() => blocker.state === 'blocked' && blocker.reset()}
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()}
      >
        You have unsaved changes to this invitation. They will be lost if you leave now.
      </ConfirmDialog>
    </>
  )
}

export function InvitationEditorPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const state = useMyEvent(id)

  if (state.status === 'loading') return <LoadingState label="Loading your event…" />
  if (state.status === 'not-found' || state.status === 'error') {
    return (
      <EmptyState
        icon={CalendarX}
        title="We couldn’t find this event"
        description="It may have been deleted, or the link is incorrect."
        action={<Button variant="secondary" onClick={() => navigate('/dashboard/events')}>Back to my events</Button>}
      />
    )
  }
  return <Editor key={state.event.id} event={state.event} />
}
