import { MapPin, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { formatCurrency } from '../../../lib/utils'
import type { ServiceProvider } from '../../../types/provider'
import { FavoriteButton } from '../../favorites/components/FavoriteButton'
import { CategoryPill } from './CategoryPill'
import { ProviderImage } from './ProviderImage'
import { RatingBadge } from './RatingBadge'

export function ProviderCard({ provider }: { provider: ServiceProvider }) {
  const href = `/services/${provider.id}`
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-champagne bg-white shadow-soft transition duration-300 hover:shadow-lift focus-within:shadow-lift motion-safe:hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] overflow-hidden">
        <ProviderImage
          name={provider.name}
          category={provider.category}
          image={provider.image}
          className="transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
        <FavoriteButton providerId={provider.id} providerName={provider.name} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <CategoryPill category={provider.category} />
          <RatingBadge rating={provider.rating} reviewCount={provider.reviewCount} />
        </div>

        <h3 className="mt-3 flex items-center gap-2 font-display text-xl font-semibold leading-snug text-ink">
          <Link to={href} className="rounded hover:text-burgundy hover:underline hover:underline-offset-4">
            {provider.name}
          </Link>
          {provider.verified && (
            <span title="Verified provider">
              <ShieldCheck className="h-[18px] w-[18px] shrink-0 text-forest" aria-hidden="true" />
              <span className="sr-only">Verified provider</span>
            </span>
          )}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-dark">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {provider.location}
        </p>
        <p className="mt-3 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-dark">{provider.description}</p>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-champagne pt-4">
          <p className="text-sm text-muted-dark">
            From <span className="font-display text-lg font-semibold text-ink">{formatCurrency(provider.startingPrice)}</span>
            <span className="block text-xs">{provider.priceUnit}</span>
          </p>
          <Link
            to={href}
            aria-label={`View details for ${provider.name}`}
            className="rounded-full border border-champagne-dark px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-burgundy hover:text-burgundy"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  )
}

export function ProviderCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-champagne bg-white motion-safe:animate-pulse" aria-hidden="true">
      <div className="aspect-[4/3] bg-champagne-light" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/5 rounded-full bg-champagne-light" />
        <div className="h-6 w-4/5 rounded bg-champagne-light" />
        <div className="h-4 w-1/3 rounded bg-champagne-light" />
        <div className="h-4 w-full rounded bg-champagne-light" />
        <div className="h-4 w-2/3 rounded bg-champagne-light" />
      </div>
    </div>
  )
}

export function ProviderGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading services" className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <ProviderCardSkeleton key={index} />
      ))}
    </div>
  )
}
