import { Search, X } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { CATEGORY_LABELS, EVENT_CATEGORIES, isEventCategory } from '../utils/eventCategories'
import { hasActiveFilters } from '../utils/eventFilters'
import type { EventFilterState, SortOrder } from '../utils/eventFilters'

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'date-asc', label: 'Soonest first' },
  { value: 'date-desc', label: 'Latest first' },
]

const controlClass =
  'h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 transition duration-150 hover:border-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10'

interface EventFiltersProps {
  filters: EventFilterState
  onChange: (changes: Partial<EventFilterState>) => void
  onClear: () => void
}

export function EventFilters({ filters, onChange, onClear }: EventFiltersProps) {
  function handleCategoryChange(value: string) {
    if (value === 'all') onChange({ category: 'all' })
    else if (isEventCategory(value)) onChange({ category: value })
  }

  function handleSortChange(value: string) {
    const option = SORT_OPTIONS.find((candidate) => candidate.value === value)
    if (option) onChange({ sort: option.value })
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="group relative flex-1">
        <label htmlFor="event-search" className="sr-only">
          Search events by title
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors duration-150 group-focus-within:text-slate-700"
          aria-hidden="true"
        />
        <input
          id="event-search"
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search by title"
          className={`${controlClass} w-full pl-9 placeholder:text-slate-400`}
        />
      </div>

      <div>
        <label htmlFor="event-category" className="sr-only">
          Category
        </label>
        <select
          id="event-category"
          value={filters.category}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className={`${controlClass} w-full sm:w-44`}
        >
          <option value="all">All categories</option>
          {EVENT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {CATEGORY_LABELS[category]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="event-sort" className="sr-only">
          Sort by date
        </label>
        <select
          id="event-sort"
          value={filters.sort}
          onChange={(e) => handleSortChange(e.target.value)}
          className={`${controlClass} w-full sm:w-40`}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters(filters) ? (
        <Button variant="ghost" onClick={onClear} className="animate-fade-in">
          <X className="h-4 w-4" aria-hidden="true" />
          Clear filters
        </Button>
      ) : null}
    </div>
  )
}
