import { LayoutGrid } from 'lucide-react'
import type { ProviderCategory } from '../../../types/provider'
import { CATEGORY_META, PROVIDER_CATEGORIES } from '../utils/categories'

interface CategoryTabsProps {
  value: ProviderCategory | 'all'
  counts: Record<ProviderCategory | 'all', number>
  onChange: (value: ProviderCategory | 'all') => void
}

const chip = (active: boolean) =>
  `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
    active
      ? 'border-forest bg-forest text-ivory shadow-sm'
      : 'border-champagne-dark bg-white text-ink hover:border-burgundy hover:text-burgundy'
  }`

/** Category chips with result counts. A horizontal scroller on small screens. */
export function CategoryTabs({ value, counts, onChange }: CategoryTabsProps) {
  const items: { id: ProviderCategory | 'all'; label: string; Icon: typeof LayoutGrid }[] = [
    { id: 'all', label: 'All services', Icon: LayoutGrid },
    ...PROVIDER_CATEGORIES.map((id) => ({ id, label: CATEGORY_META[id].label, Icon: CATEGORY_META[id].icon })),
  ]

  return (
    <nav aria-label="Service categories">
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
        {items.map(({ id, label, Icon }) => {
          const active = value === id
          return (
            <li key={id} className="shrink-0">
              <button type="button" aria-pressed={active} onClick={() => onChange(id)} className={chip(active)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-ivory/20 text-ivory' : 'bg-champagne-light text-muted-dark'}`}
                  aria-label={`${counts[id]} ${counts[id] === 1 ? 'result' : 'results'}`}
                >
                  {counts[id]}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
