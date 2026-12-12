import { LayoutTemplate } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useAuth } from '../../auth/hooks/useAuth'
import { CATEGORY_LABELS, EVENT_CATEGORIES, isEventCategory } from '../../events/utils/eventCategories'
import { SelectEventDialog } from '../components/SelectEventDialog'
import { TemplateCard } from '../components/TemplateCard'
import { TemplatePreviewModal } from '../components/TemplatePreviewModal'
import { getTemplate, templates } from '../registry'
import type { TemplateDefinition } from '../types'
import { editorPath } from '../utils/paths'

/** Browse, preview and pick an invitation template. Public, so visitors can look before they sign up. */
export function TemplateGalleryPage() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()

  const typeParam = params.get('type')
  const filter = typeParam && isEventCategory(typeParam) ? typeParam : 'all'
  const eventId = params.get('eventId')

  const [previewing, setPreviewing] = useState<TemplateDefinition | null>(null)
  // After logging in from the gallery, the same template is reopened (?use=).
  const [selecting, setSelecting] = useState<string | null>(() => {
    const use = params.get('use')
    return use && getTemplate(use) ? use : null
  })

  const visible = filter === 'all' ? templates : templates.filter((template) => template.eventType === filter)
  const categories = EVENT_CATEGORIES.filter((category) => templates.some((template) => template.eventType === category))

  function select(template: TemplateDefinition) {
    setPreviewing(null)
    if (user && eventId) {
      navigate(editorPath(eventId, template.id))
      return
    }
    setSelecting(template.id)
  }

  function setFilter(next: string) {
    const copy = new URLSearchParams(params)
    copy.delete('use')
    if (next === 'all') copy.delete('type')
    else copy.set('type', next)
    setParams(copy, { replace: true })
  }

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-medium transition duration-200 motion-safe:hover:-translate-y-0.5 ${
      active ? 'border-forest bg-forest text-ivory' : 'border-champagne-dark bg-white text-ink hover:border-burgundy hover:text-burgundy'
    }`

  return (
    <section className="animate-page-in">
      <PageHeader
        title="Invitation templates"
        description="Pick a design for your digital invitation, personalize it with your details and watch it update live."
      />

      <div role="group" aria-label="Filter by event type" className="mb-8 flex flex-wrap gap-2">
        <button type="button" className={chip(filter === 'all')} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          All templates ({templates.length})
        </button>
        {categories.map((category) => (
          <button key={category} type="button" className={chip(filter === category)} aria-pressed={filter === category} onClick={() => setFilter(category)}>
            {CATEGORY_LABELS[category]}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={LayoutTemplate} title="No templates here yet" description="Try another event type." />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((template) => (
            <li key={template.id}>
              <TemplateCard template={template} onPreview={() => setPreviewing(template)} onSelect={() => select(template)} />
            </li>
          ))}
        </ul>
      )}

      <TemplatePreviewModal template={previewing} onClose={() => setPreviewing(null)} onSelect={select} />
      <SelectEventDialog templateId={selecting} returnTo={`${pathname}?use=${selecting ?? ''}`} onClose={() => setSelecting(null)} />
    </section>
  )
}
