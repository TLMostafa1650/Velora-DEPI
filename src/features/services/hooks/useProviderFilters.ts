import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DEFAULT_FILTERS, filtersToParams, parseFilters } from '../utils/providerFilters'
import type { ProviderFilters } from '../utils/providerFilters'

/** Filter state that lives in the page address (?category=venue&min=5000...). */
export function useProviderFilters() {
  const [params, setParams] = useSearchParams()
  const search = params.toString()
  // `search` is a stable string, so the filters object only changes when the address does.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filters = useMemo(() => parseFilters(params), [search])

  const setFilters = useCallback(
    (changes: Partial<ProviderFilters>) => {
      setParams((current) => filtersToParams({ ...parseFilters(current), ...changes }), { replace: true })
    },
    [setParams],
  )

  const clearFilters = useCallback(() => {
    // Keep the chosen sort order: it is a view preference, not a filter.
    setParams((current) => filtersToParams({ ...DEFAULT_FILTERS, sort: parseFilters(current).sort }), { replace: true })
  }, [setParams])

  return { filters, setFilters, clearFilters }
}
