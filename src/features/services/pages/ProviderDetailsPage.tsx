import { ArrowLeft, CalendarCheck, Check, Clock, Languages, MapPin, ShieldCheck, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Card } from '../../../components/cards/Card'
import { EmptyState } from '../../../components/feedback/EmptyState'
import { ErrorMessage } from '../../../components/feedback/ErrorMessage'
import { LoadingState } from '../../../components/feedback/LoadingState'
import { Button } from '../../../components/ui/Button'
import { buttonStyles } from '../../../components/ui/buttonStyles'
import { Ornament } from '../../../components/ui/Ornament'
import { formatCurrency } from '../../../lib/utils'
import type { ServiceProvider } from '../../../types/provider'
import { FavoriteButton } from '../../favorites/components/FavoriteButton'
import { CategoryPill } from '../components/CategoryPill'
import { PackageCard } from '../components/PackageCard'
import { ProviderCard } from '../components/ProviderCard'
import { ProviderImage } from '../components/ProviderImage'
import { RatingBadge } from '../components/RatingBadge'
import { ReviewList } from '../components/ReviewList'
import { useProvider } from '../hooks/useProvider'
import { useProviders } from '../hooks/useProviders'
import { CATEGORY_META } from '../utils/categories'

function BackLink() {
  return (
    <Link to="/services" className="group mb-6 inline-flex items-center gap-1.5 rounded text-sm font-medium text-muted-dark transition-colors hover:text-ink">
      <ArrowLeft className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-0.5" aria-hidden="true" />
      Back to services
    </Link>
  )
}

export function ProviderDetailsPage() {
  const { providerId } = useParams()
  const { state, reload } = useProvider(providerId)

  if (state.status === 'loading') {
    return <LoadingState fullPage label="Loading provider…" />
  }

  if (state.status === 'error') {
    return (
      <div>
        <BackLink />
        <ErrorMessage
          title="We could not load this provider"
          message="Check your connection and try again."
          action={<Button size="sm" variant="secondary" onClick={reload}>Try again</Button>}
        />
      </div>
    )
  }

  if (state.status === 'not-found') {
    return (
      <div>
        <BackLink />
        <EmptyState
          title="We could not find this provider"
          description="The listing may have been removed, or the link is incorrect."
          action={<Link to="/services" className={buttonStyles()}>Browse all services</Link>}
        />
      </div>
    )
  }

  return <ProviderProfile provider={state.provider} />
}

function ProviderProfile({ provider }: { provider: ServiceProvider }) {
  const meta = CATEGORY_META[provider.category]
  const bookHref = `/services/${provider.id}/book`
  const facts = [
    { icon: CalendarCheck, label: 'Experience', value: `${provider.yearsExperience} years` },
    { icon: Clock, label: 'Replies', value: provider.responseTime },
    { icon: Languages, label: 'Languages', value: provider.languages.join(', ') },
    ...(provider.capacity ? [{ icon: Users, label: 'Capacity', value: `Up to ${provider.capacity} guests` }] : []),
  ]

  return (
    <article>
      <BackLink />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <div className="min-w-0 space-y-10">
          <header>
            <div className="relative aspect-[16/8] overflow-hidden rounded-3xl shadow-soft">
              <ProviderImage name={provider.name} category={provider.category} image={provider.image} iconClassName="h-20 w-20" />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CategoryPill category={provider.category} />
              {provider.verified && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Verified provider
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl font-semibold leading-tight text-ink sm:text-4xl">{provider.name}</h1>
            <Ornament className="mt-3" />
            <p className="mt-3 text-lg text-muted-dark">{provider.tagline}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-dark">
              <RatingBadge rating={provider.rating} reviewCount={provider.reviewCount} />
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {provider.location}
              </span>
            </div>
          </header>

          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="font-display text-2xl font-semibold text-ink">About</h2>
            <p className="mt-3 leading-relaxed text-ink">{provider.about}</p>
            <dl className="mt-6 grid gap-4 sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3 rounded-2xl border border-champagne bg-white p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-champagne-light text-burgundy">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-xs text-muted-dark">{label}</dt>
                    <dd className="text-sm font-semibold text-ink">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="services-heading">
            <h2 id="services-heading" className="font-display text-2xl font-semibold text-ink">What you get</h2>
            <ul className="mt-4 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {provider.services.map((service) => (
                <li key={service} className="flex items-start gap-2.5 text-sm text-ink">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                  {service}
                </li>
              ))}
            </ul>
            <h3 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted-dark">Highlights</h3>
            <ul className="mt-3 space-y-2">
              {provider.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2.5 text-sm text-ink">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="packages-heading">
            <h2 id="packages-heading" className="font-display text-2xl font-semibold text-ink">Packages</h2>
            <p className="mt-1 text-sm text-muted-dark">Prices are estimates. The provider confirms the final quote after your request.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {provider.packages.map((pack) => (
                <PackageCard key={pack.id} providerId={provider.id} providerName={provider.name} pack={pack} priceUnit={provider.priceUnit} />
              ))}
            </div>
          </section>

          <section aria-labelledby="reviews-heading">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
              <h2 id="reviews-heading" className="font-display text-2xl font-semibold text-ink">Reviews</h2>
              <p className="text-sm text-muted-dark">
                {provider.rating.toFixed(1)} out of 5 from {provider.reviewCount} reviews
              </p>
            </div>
            <Card>
              <ReviewList reviews={provider.reviews} />
            </Card>
          </section>
        </div>

        <aside aria-label="Booking" className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <p className="text-sm text-muted-dark">Starting from</p>
            <p className="font-display text-3xl font-semibold text-ink">
              {formatCurrency(provider.startingPrice)}
              <span className="ml-1.5 font-sans text-sm font-normal text-muted-dark">{provider.priceUnit}</span>
            </p>
            <Link to={bookHref} className={buttonStyles({ size: 'lg', fullWidth: true, className: 'mt-5' })}>
              Request booking
            </Link>
            <FavoriteButton providerId={provider.id} providerName={provider.name} variant="labeled" className="mt-3 w-full" />
            <p className="mt-4 text-xs leading-relaxed text-muted-dark">
              Sending a request is free. {provider.name} replies within {provider.responseTime.replace(/^Within /, '')} to confirm availability.
            </p>
            <p className="mt-3 border-t border-champagne pt-3 text-xs text-muted-dark">{meta.label}</p>
          </Card>
        </aside>
      </div>

      <RelatedProviders current={provider} />
    </article>
  )
}

function RelatedProviders({ current }: { current: ServiceProvider }) {
  const { providers } = useProviders()
  const related = providers.filter((p) => p.category === current.category && p.id !== current.id).slice(0, 3)
  if (related.length === 0) return null

  return (
    <section aria-labelledby="related-heading" className="mt-14">
      <h2 id="related-heading" className="mb-6 font-display text-2xl font-semibold text-ink">
        More in {CATEGORY_META[current.category].label}
      </h2>
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {related.map((provider) => (
          <li key={provider.id}>
            <ProviderCard provider={provider} />
          </li>
        ))}
      </ul>
    </section>
  )
}
