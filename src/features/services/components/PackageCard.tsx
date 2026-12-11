import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { formatCurrency } from '../../../lib/utils'
import type { ServicePackage } from '../../../types/provider'

interface PackageCardProps {
  providerId: string
  providerName: string
  pack: ServicePackage
  priceUnit: string
}

export function PackageCard({ providerId, providerName, pack, priceUnit }: PackageCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-champagne bg-white p-5">
      <h3 className="font-display text-xl font-semibold text-ink">{pack.name}</h3>
      <p className="mt-1 text-sm text-muted-dark">{pack.description}</p>
      <p className="mt-4 font-display text-2xl font-semibold text-burgundy">
        {formatCurrency(pack.price)}
        <span className="ml-1.5 font-sans text-xs font-normal text-muted-dark">{priceUnit}</span>
      </p>
      <ul className="mt-4 flex-1 space-y-2 text-sm text-ink">
        {pack.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
      <Link
        to={`/services/${providerId}/book?package=${encodeURIComponent(pack.id)}`}
        aria-label={`Request ${pack.name} from ${providerName}`}
        className={buttonStyles({ variant: 'secondary', fullWidth: true, className: 'mt-5' })}
      >
        Request this package
      </Link>
    </article>
  )
}
