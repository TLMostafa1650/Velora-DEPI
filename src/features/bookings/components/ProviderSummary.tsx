import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ServiceProvider } from '../../../types/provider'
import { ProviderImage } from '../../services/components/ProviderImage'
import { RatingBadge } from '../../services/components/RatingBadge'
import { CATEGORY_META } from '../../services/utils/categories'

export function ProviderSummary({ provider }: { provider: ServiceProvider }) {
  return (
    <div className="flex items-center gap-4">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl">
        <ProviderImage name={provider.name} category={provider.category} image={provider.image} iconClassName="h-8 w-8" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-dark">{CATEGORY_META[provider.category].label}</p>
        <h2 className="font-display text-lg font-semibold leading-snug text-ink">
          <Link to={`/services/${provider.id}`} className="rounded hover:text-burgundy hover:underline hover:underline-offset-4">
            {provider.name}
          </Link>
        </h2>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-dark">
          <MapPin className="h-3 w-3" aria-hidden="true" />
          {provider.location}
        </p>
        <RatingBadge rating={provider.rating} reviewCount={provider.reviewCount} className="mt-1" />
      </div>
    </div>
  )
}
