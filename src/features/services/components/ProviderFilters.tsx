import { Heart, Search, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Input } from '../../../components/forms/Input'
import { Select } from '../../../components/forms/Select'
import { Button } from '../../../components/ui/Button'
import { hasActiveFilters, RATING_OPTIONS, SORT_OPTIONS } from '../utils/providerFilters'
import type { ProviderFilters as Filters, SortKey } from '../utils/providerFilters'

interface ProviderFiltersProps {
  filters: Filters
  locations: string[]
  /** Saved-only filter is offered to signed-in users only. */
  canFilterSaved: boolean
  onChange: (changes: Partial<Filters>) => void
  onClear: () => void
}

const labelClass = 'mb-1.5 block text-sm font-medium text-ink'
const SEARCH_DELAY_MS = 250

function parsePrice(value: string): number | null {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : null
}

export function ProviderFilters({ filters, locations, canFilterSaved, onChange, onClear }: ProviderFiltersProps) {
  const ids = { search: useId(), location: useId(), min: useId(), max: useId(), rating: useId(), sort: useId() }

  // The text box keeps its own state and updates the address after a short pause,
  // so typing never jumps or lags.
  const [text, setText] = useState(filters.query)
  const lastPushed = useRef(filters.query)
  useEffect(() => {
    if (filters.query !== lastPushed.current) {
      // Changed from outside (for example "Clear filters").
      lastPushed.current = filters.query
      setText(filters.query)
    }
  }, [filters.query])

  useEffect(() => {
    if (text === lastPushed.current) return
    const timer = setTimeout(() => {
      lastPushed.current = text
      onChange({ query: text })
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [text, onChange])

  const priceOrderWrong = filters.minPrice !== null && filters.maxPrice !== null && filters.minPrice > filters.maxPrice
  const active = hasActiveFilters(filters) || text.trim() !== ''

  return (
    <section aria-label="Search and filters" className="rounded-3xl border border-champagne bg-white p-4 shadow-soft sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="sm:col-span-2 lg:col-span-5">
          <label htmlFor={ids.search} className={labelClass}>Search</label>
          <Input
            id={ids.search}
            type="search"
            icon={Search}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Try “photographer”, “rooftop” or “bridal”"
            autoComplete="off"
          />
        </div>

        <div className="lg:col-span-4">
          <label htmlFor={ids.location} className={labelClass}>Location</label>
          <Select id={ids.location} value={filters.location} onChange={(event) => onChange({ location: event.target.value })}>
            <option value="all">All of Alexandria</option>
            {locations.map((location) => (
              <option key={location} value={location}>{location}</option>
            ))}
          </Select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor={ids.sort} className={labelClass}>Sort by</label>
          <Select id={ids.sort} value={filters.sort} onChange={(event) => onChange({ sort: event.target.value as SortKey })}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </div>

        <div className="lg:col-span-3">
          <label htmlFor={ids.min} className={labelClass}>Min price (EGP)</label>
          <Input
            id={ids.min}
            type="number"
            inputMode="numeric"
            min={0}
            step={500}
            placeholder="0"
            value={filters.minPrice ?? ''}
            aria-invalid={priceOrderWrong || undefined}
            onChange={(event) => onChange({ minPrice: parsePrice(event.target.value) })}
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor={ids.max} className={labelClass}>Max price (EGP)</label>
          <Input
            id={ids.max}
            type="number"
            inputMode="numeric"
            min={0}
            step={500}
            placeholder="No limit"
            value={filters.maxPrice ?? ''}
            aria-invalid={priceOrderWrong || undefined}
            aria-describedby={priceOrderWrong ? `${ids.max}-error` : undefined}
            onChange={(event) => onChange({ maxPrice: parsePrice(event.target.value) })}
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor={ids.rating} className={labelClass}>Rating</label>
          <Select
            id={ids.rating}
            value={String(filters.minRating)}
            onChange={(event) => onChange({ minRating: Number(event.target.value) })}
          >
            {RATING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </div>

        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3">
          {canFilterSaved && (
            <Button
              type="button"
              variant={filters.savedOnly ? 'primary' : 'secondary'}
              aria-pressed={filters.savedOnly}
              onClick={() => onChange({ savedOnly: !filters.savedOnly })}
              className="flex-1"
            >
              <Heart className={`h-4 w-4 ${filters.savedOnly ? 'fill-current' : ''}`} aria-hidden="true" />
              Saved only
            </Button>
          )}
          {active && (
            <Button type="button" variant="ghost" onClick={onClear}>
              <X className="h-4 w-4" aria-hidden="true" />
              Clear filters
            </Button>
          )}
        </div>
      </div>
      {priceOrderWrong && (
        <p id={`${ids.max}-error`} role="alert" className="mt-3 text-sm text-red-800">
          The minimum price is higher than the maximum, so nothing can match.
        </p>
      )}
    </section>
  )
}
