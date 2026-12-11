import { Heart } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { PageHeader } from '../../../components/ui/PageHeader'
import { ProviderCard, ProviderGridSkeleton } from '../../services/components/ProviderCard'
import { useProviders } from '../../services/hooks/useProviders'
import { useFavorites } from '../hooks/useFavorites'

export function FavoritesPage() {
  const { favorites, status, reload } = useFavorites()
  const { providers, isLoading: providersLoading, error: providersError, reload: reloadProviders } = useProviders()
  const summaryRef = useRef<HTMLParagraphElement>(null)

  // Newest saved first. A saved provider that no longer exists is skipped.
  const saved = useMemo(
    () =>
      favorites.flatMap((favorite) => {
        const provider = providers.find((candidate) => candidate.id === favorite.providerId)
        return provider ? [provider] : []
      }),
    [favorites, providers],
  )

  // When a card is removed the focused heart disappears, so move focus to the summary line.
  const previousCount = useRef(saved.length)
  useEffect(() => {
    if (saved.length < previousCount.current) summaryRef.current?.focus()
    previousCount.current = saved.length
  }, [saved.length])

  const loading = status === 'loading' || status === 'idle' || providersLoading

  function renderContent() {
    if (status === 'error' || providersError) {
      return (
        <ErrorMessage
          title="We could not load your favorites"
          message="Check your connection and try again."
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                reload()
                reloadProviders()
              }}
            >
              Try again
            </Button>
          }
        />
      )
    }

    if (loading) return <ProviderGridSkeleton count={3} />

    if (saved.length === 0) {
      return (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Tap the heart on any provider to keep it here and compare it later."
          action={<Link to="/services" className={buttonStyles()}>Browse services</Link>}
        />
      )
    }

    return (
      <div className="space-y-5">
        <p ref={summaryRef} tabIndex={-1} aria-live="polite" className="text-sm text-muted-dark focus:outline-none">
          {saved.length} saved {saved.length === 1 ? 'provider' : 'providers'}
        </p>
        <ul className="grid gap-6 sm:grid-cols-2 2xl:grid-cols-3">
          {saved.map((provider) => (
            <li key={provider.id}>
              <ProviderCard provider={provider} />
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <>
      <PageHeader title="Favorites" description="Providers you have saved for later." />
      {renderContent()}
    </>
  )
}
