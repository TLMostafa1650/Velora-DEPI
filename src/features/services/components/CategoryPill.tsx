import type { ProviderCategory } from '../../../types/provider'
import { CATEGORY_META } from '../utils/categories'

export function CategoryPill({ category, className = '' }: { category: ProviderCategory; className?: string }) {
  const { icon: Icon, label } = CATEGORY_META[category]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-champagne-light px-3 py-1 text-xs font-medium text-forest ${className}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  )
}
