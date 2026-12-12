import type { ProviderCategory, ServiceProvider } from '../../../types/provider'
import { CATEGORY_META, isProviderCategory } from './categories'

export type SortKey = 'recommended' | 'rating' | 'price-asc' | 'price-desc' | 'reviews'

export interface ProviderFilters {
  query: string
  category: ProviderCategory | 'all'
  /** A provider's `location`, or "all". */
  location: string
  minPrice: number | null
  maxPrice: number | null
  /** 0 means any rating. */
  minRating: number
  sort: SortKey
  savedOnly: boolean
}

export const DEFAULT_FILTERS: ProviderFilters = {
  query: '',
  category: 'all',
  location: 'all',
  minPrice: null,
  maxPrice: null,
  minRating: 0,
  sort: 'recommended',
  savedOnly: false,
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Top rated' },
  { value: 'reviews', label: 'Most reviewed' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

export const RATING_OPTIONS = [
  { value: 0, label: 'Any rating' },
  { value: 4, label: '4.0 and up' },
  { value: 4.5, label: '4.5 and up' },
  { value: 4.8, label: '4.8 and up' },
]

const isSortKey = (value: string | null): value is SortKey => SORT_OPTIONS.some((option) => option.value === value)

function parseNumber(value: string | null): number | null {
  if (value === null || value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

/** Reads the filters from the page address so a filtered list can be shared or bookmarked. */
export function parseFilters(params: URLSearchParams): ProviderFilters {
  const category = params.get('category') ?? ''
  const sort = params.get('sort')
  const rating = parseNumber(params.get('rating'))
  return {
    query: params.get('q') ?? '',
    category: isProviderCategory(category) ? category : 'all',
    location: params.get('location') || 'all',
    minPrice: parseNumber(params.get('min')),
    maxPrice: parseNumber(params.get('max')),
    minRating: rating !== null && rating <= 5 ? rating : 0,
    sort: isSortKey(sort) ? sort : DEFAULT_FILTERS.sort,
    savedOnly: params.get('saved') === '1',
  }
}

/** Only values that differ from the defaults are written, which keeps addresses short. */
export function filtersToParams(filters: ProviderFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.query.trim()) params.set('q', filters.query.trim())
  if (filters.category !== 'all') params.set('category', filters.category)
  if (filters.location !== 'all') params.set('location', filters.location)
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice))
  if (filters.minRating > 0) params.set('rating', String(filters.minRating))
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort)
  if (filters.savedOnly) params.set('saved', '1')
  return params
}

/** Sorting is not counted: it changes the order, not which providers are shown. */
export function hasActiveFilters(filters: ProviderFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.location !== 'all' ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.minRating > 0 ||
    filters.savedOnly
  )
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function searchableText(provider: ServiceProvider): string {
  return normalize(
    [
      provider.name,
      provider.tagline,
      provider.description,
      provider.location,
      CATEGORY_META[provider.category].label,
      ...provider.tags,
      ...provider.services,
    ].join(' '),
  )
}

/** Every word typed must appear somewhere in the provider's details. */
export function matchesQuery(provider: ServiceProvider, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const text = searchableText(provider)
  return words.every((word) => text.includes(word))
}

export type FilterOptions = { favoriteIds?: ReadonlySet<string>; ignoreCategory?: boolean }

export function filterProviders(
  providers: ServiceProvider[],
  filters: ProviderFilters,
  { favoriteIds, ignoreCategory = false }: FilterOptions = {},
): ServiceProvider[] {
  return providers.filter((provider) => {
    if (!ignoreCategory && filters.category !== 'all' && provider.category !== filters.category) return false
    if (filters.location !== 'all' && provider.location !== filters.location) return false
    if (filters.minPrice !== null && provider.startingPrice < filters.minPrice) return false
    if (filters.maxPrice !== null && provider.startingPrice > filters.maxPrice) return false
    if (provider.rating < filters.minRating) return false
    if (filters.savedOnly && !favoriteIds?.has(provider.id)) return false
    return matchesQuery(provider, filters.query)
  })
}

/** Rating pulled towards 4.0 for providers with few reviews, so one 5-star review does not win. */
function recommendedScore(provider: ServiceProvider): number {
  const PRIOR_RATING = 4
  const PRIOR_WEIGHT = 20
  return (provider.rating * provider.reviewCount + PRIOR_RATING * PRIOR_WEIGHT) / (provider.reviewCount + PRIOR_WEIGHT)
}

export function sortProviders(providers: ServiceProvider[], sort: SortKey): ServiceProvider[] {
  const byName = (a: ServiceProvider, b: ServiceProvider) => a.name.localeCompare(b.name)
  const copy = [...providers]
  switch (sort) {
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || byName(a, b))
    case 'reviews':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount || byName(a, b))
    case 'price-asc':
      return copy.sort((a, b) => a.startingPrice - b.startingPrice || byName(a, b))
    case 'price-desc':
      return copy.sort((a, b) => b.startingPrice - a.startingPrice || byName(a, b))
    default:
      return copy.sort((a, b) => recommendedScore(b) - recommendedScore(a) || byName(a, b))
  }
}

/** How many providers each category would show with the other filters applied. */
export function countByCategory(
  providers: ServiceProvider[],
  filters: ProviderFilters,
  favoriteIds?: ReadonlySet<string>,
): Record<ProviderCategory | 'all', number> {
  const visible = filterProviders(providers, filters, { favoriteIds, ignoreCategory: true })
  const counts = { all: visible.length, venue: 0, photography: 0, decoration: 0, entertainment: 0, makeup: 0 }
  for (const provider of visible) counts[provider.category] += 1
  return counts
}

export function getLocations(providers: ServiceProvider[]): string[] {
  return Array.from(new Set(providers.map((provider) => provider.location))).sort((a, b) => a.localeCompare(b))
}
