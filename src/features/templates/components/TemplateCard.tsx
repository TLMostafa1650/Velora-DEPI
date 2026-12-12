import { Eye, Sparkles } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { sampleData } from '../constants'
import type { TemplateDefinition } from '../types'
import { TemplateStage } from './TemplateStage'

interface TemplateCardProps {
  template: TemplateDefinition
  onPreview: () => void
  onSelect: () => void
}

export function TemplateCard({ template, onPreview, onSelect }: TemplateCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-champagne bg-white shadow-soft transition duration-300 focus-within:shadow-lift hover:shadow-lift motion-safe:hover:-translate-y-1">
      <div className="relative h-[340px] overflow-hidden bg-champagne-light">
        {/* The real template, scaled down, is the thumbnail. */}
        <div aria-hidden="true" className="pointer-events-none pt-5 transition-transform duration-500 motion-safe:group-hover:scale-[1.04]">
          <TemplateStage template={template} data={{ ...sampleData, color: template.defaultColor }} scale={0.72} />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center gap-2 bg-gradient-to-t from-forest-dark/80 to-transparent p-4 pt-10 opacity-0 transition duration-300 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
          <Button size="sm" variant="secondary" onClick={onPreview} aria-label={`Preview ${template.name}`}>
            <Eye className="h-4 w-4" aria-hidden="true" />Preview
          </Button>
          <Button size="sm" onClick={onSelect} aria-label={`Use ${template.name}`}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />Use template
          </Button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-burgundy">{CATEGORY_LABELS[template.eventType]}</p>
        <h3 className="mt-1 font-display text-xl font-semibold text-ink">{template.name}</h3>
        <p className="mt-1.5 text-sm text-muted-dark">{template.description}</p>
      </div>
    </article>
  )
}
