import { describe, expect, it } from 'vitest'
import { mockProviders } from '../data/providers'
import {
  countByCategory,
  DEFAULT_FILTERS,
  filterProviders,
  filtersToParams,
  hasActiveFilters,
  matchesQuery,
  parseFilters,
  sortProviders,
} from '../features/services/utils/providerFilters'

const ids = (list: { id: string }[]) => list.map((item) => item.id)

describe('sample data', () => {
  it('covers all five categories and keeps starting prices consistent', () => {
    const categories = new Set(mockProviders.map((p) => p.category))
    expect([...categories].sort()).toEqual(['decoration', 'entertainment', 'makeup', 'photography', 'venue'])
    for (const provider of mockProviders) {
      expect(provider.startingPrice).toBe(Math.min(...provider.packages.map((p) => p.price)))
    }
    expect(new Set(mockProviders.map((p) => p.id)).size).toBe(mockProviders.length)
  })
})

describe('filterProviders', () => {
  it('filters by category', () => {
    const result = filterProviders(mockProviders, { ...DEFAULT_FILTERS, category: 'makeup' })
    expect(result.length).toBe(3)
    expect(result.every((p) => p.category === 'makeup')).toBe(true)
  })

  it('matches every word of the search text, ignoring case and accents', () => {
    expect(ids(filterProviders(mockProviders, { ...DEFAULT_FILTERS, query: 'ROOFTOP harbour' }))).toEqual(['lighthouse-terrace'])
    expect(matchesQuery(mockProviders[0], 'sea  view')).toBe(true)
    expect(matchesQuery(mockProviders[0], 'rooftop')).toBe(false)
    expect(filterProviders(mockProviders, { ...DEFAULT_FILTERS, query: '   ' })).toHaveLength(mockProviders.length)
  })

  it('finds providers by their service keywords and location', () => {
    expect(ids(filterProviders(mockProviders, { ...DEFAULT_FILTERS, query: 'florist' }))).toEqual(['petal-and-pearl'])
    const roushdy = filterProviders(mockProviders, { ...DEFAULT_FILTERS, query: 'roushdy' })
    expect(roushdy.every((p) => p.location.startsWith('Roushdy'))).toBe(true)
  })

  it('applies price and rating limits to the starting price', () => {
    const cheap = filterProviders(mockProviders, { ...DEFAULT_FILTERS, maxPrice: 2000 })
    expect(cheap.length).toBeGreaterThan(0)
    expect(cheap.every((p) => p.startingPrice <= 2000)).toBe(true)
    const top = filterProviders(mockProviders, { ...DEFAULT_FILTERS, minRating: 4.8 })
    expect(top.every((p) => p.rating >= 4.8)).toBe(true)
    expect(filterProviders(mockProviders, { ...DEFAULT_FILTERS, minPrice: 5000, maxPrice: 1000 })).toEqual([])
  })

  it('limits to saved providers', () => {
    const saved = new Set(['glow-by-dina'])
    expect(ids(filterProviders(mockProviders, { ...DEFAULT_FILTERS, savedOnly: true }, { favoriteIds: saved }))).toEqual(['glow-by-dina'])
    expect(filterProviders(mockProviders, { ...DEFAULT_FILTERS, savedOnly: true })).toEqual([])
  })
})

describe('sortProviders', () => {
  it('sorts by price both ways without changing the input', () => {
    const before = ids(mockProviders)
    const asc = sortProviders(mockProviders, 'price-asc')
    const desc = sortProviders(mockProviders, 'price-desc')
    expect(asc[0].startingPrice).toBe(Math.min(...mockProviders.map((p) => p.startingPrice)))
    expect(desc[0].startingPrice).toBe(Math.max(...mockProviders.map((p) => p.startingPrice)))
    expect(ids(mockProviders)).toEqual(before)
  })

  it('puts the best rated first', () => {
    expect(sortProviders(mockProviders, 'rating')[0].rating).toBe(4.9)
  })

  it('does not let a handful of reviews beat a long, strong record when recommending', () => {
    const base = mockProviders[0]
    const few = { ...base, id: 'few', rating: 5, reviewCount: 1 }
    const many = { ...base, id: 'many', rating: 4.8, reviewCount: 200 }
    expect(ids(sortProviders([few, many], 'recommended'))).toEqual(['many', 'few'])
  })
})

describe('countByCategory', () => {
  it('counts each category with the other filters applied', () => {
    const counts = countByCategory(mockProviders, { ...DEFAULT_FILTERS, category: 'venue', minRating: 4.8 })
    expect(counts.all).toBe(filterProviders(mockProviders, { ...DEFAULT_FILTERS, minRating: 4.8 }).length)
    expect(counts.photography).toBeGreaterThan(0)
    expect(counts.venue).toBe(1)
  })
})

describe('address parameters', () => {
  it('round-trips filters and drops defaults', () => {
    const filters = { ...DEFAULT_FILTERS, query: 'bridal', category: 'makeup' as const, minPrice: 1000, maxPrice: 8000, minRating: 4.5, sort: 'price-asc' as const, savedOnly: true, location: 'Smouha, Alexandria' }
    expect(parseFilters(filtersToParams(filters))).toEqual(filters)
    expect(filtersToParams(DEFAULT_FILTERS).toString()).toBe('')
  })

  it('ignores invalid values', () => {
    const parsed = parseFilters(new URLSearchParams('category=catering&min=abc&max=-5&rating=9&sort=nope'))
    expect(parsed).toEqual(DEFAULT_FILTERS)
  })

  it('does not count the sort order as a filter', () => {
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, sort: 'rating' })).toBe(false)
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, minPrice: 0 })).toBe(true)
  })
})
