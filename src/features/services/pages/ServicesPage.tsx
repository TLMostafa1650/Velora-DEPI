import { SearchX, Info } from 'lucide-react'
import { useMemo } from 'react'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { Button } from '../../../components/ui/Button'
import { PageHeader } from '../../../components/ui/PageHeader'
import { useAuth } from '../../auth/hooks/useAuth'
import { useFavorites } from '../../favorites/hooks/useFavorites'
import { CategoryTabs } from '../components/CategoryTabs'
import { ProviderCard, ProviderGridSkeleton } from '../components/ProviderCard'
import { ProviderFilters } from '../components/ProviderFilters'
import { useProviderFilters } from '../hooks/useProviderFilters'
import { useProviders } from '../hooks/useProviders'
import { CATEGORY_META } from '../utils/categories'
import { countByCategory, filterProviders, getLocations, sortProviders } from '../utils/providerFilters'

export function ServicesPage() {
  const { user } = useAuth()
  const { favorites } = useFavorites()
  const { providers, isLoading, error, reload } = useProviders()
  const { filters: rawFilters, setFilters, clearFilters } = useProviderFilters()

  // Guests have no saved list, so a leftover ?saved=1 is ignored for them.
  const canFilterSaved = Boolean(user)
  const filters = useMemo(
    () => (canFilterSaved ? rawFilters : { ...rawFilters, savedOnly: false }),
    [rawFilters, canFilterSaved],
  )
  const favoriteIds = useMemo(() => new Set(favorites.map((favorite) => favorite.providerId)), [favorites])

  const locations = useMemo(() => getLocations(providers), [providers])
  const counts = useMemo(() => countByCategory(providers, filters, favoriteIds), [providers, filters, favoriteIds])
  const visible = useMemo(
    () => sortProviders(filterProviders(providers, filters, { favoriteIds }), filters.sort),
    [providers, filters, favoriteIds],
  )

  const heading = filters.category === 'all' ? 'Find the right services for your event' : CATEGORY_META[filters.category].label
  const description =
    filters.category === 'all'
      ? 'Browse trusted venues, photographers, decorators, entertainers and makeup artists in Alexandria.'
      : CATEGORY_META[filters.category].description

  function renderResults() {
    if (isLoading) return <ProviderGridSkeleton />

    if (error) {
      return (
        <ErrorMessage
          title="We could not load the services"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      )
    }

    if (visible.length === 0) {
      const onlySaved = filters.savedOnly && favoriteIds.size === 0
      return (
        <EmptyState
          icon={onlySaved ? Info : SearchX}
          title={onlySaved ? 'You have not saved any services yet' : 'No services match your search'}
          description={
            onlySaved
              ? 'Tap the heart on a provider to save it here for later.'
              : 'Try a different word, widen the price range or remove a filter.'
          }
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      )
    }

    return (
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((provider) => (
          <li key={provider.id}>
            <ProviderCard provider={provider} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section>
      <PageHeader title={heading} description={description} />

      <div className="space-y-5">
        <CategoryTabs value={filters.category} counts={counts} onChange={(category) => setFilters({ category })} />
        <ProviderFilters
          filters={filters}
          locations={locations}
          canFilterSaved={canFilterSaved}
          onChange={setFilters}
          onClear={clearFilters}
        />

        {!isLoading && !error && (
          <p className="text-sm text-muted-dark" aria-live="polite">
            Showing {visible.length} of {providers.length} {providers.length === 1 ? 'service' : 'services'}
          </p>
        )}

        {renderResults()}
      </div>
    </section>
  )
}
