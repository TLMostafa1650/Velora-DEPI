import { Sparkles } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Modal } from '../../../components/ui/Modal'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { sampleData } from '../constants'
import type { TemplateDefinition } from '../types'
import { TemplateStage } from './TemplateStage'

interface TemplatePreviewModalProps {
  template: TemplateDefinition | null
  onClose: () => void
  onSelect: (template: TemplateDefinition) => void
}

export function TemplatePreviewModal({ template, onClose, onSelect }: TemplatePreviewModalProps) {
  return (
    <Modal
      open={template !== null}
      onClose={onClose}
      title={template ? `${template.name} preview` : ''}
      description={template ? `${CATEGORY_LABELS[template.eventType]} · shown with sample details` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          {template && <Button onClick={() => onSelect(template)}><Sparkles className="h-4 w-4" aria-hidden="true" />Use this template</Button>}
        </>
      }
    >
      {template && (
        <div className="rounded-2xl bg-champagne-light px-4 py-8">
          <TemplateStage template={template} data={{ ...sampleData, color: template.defaultColor }} scale={1.15} />
        </div>
      )}
    </Modal>
  )
}
