import { Star } from 'lucide-react'

interface RatingBadgeProps {
  rating: number
  reviewCount?: number
  className?: string
}

export function RatingBadge({ rating, reviewCount, className = '' }: RatingBadgeProps) {
  const label =
    reviewCount === undefined
      ? `Rated ${rating.toFixed(1)} out of 5`
      : `Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} reviews`
  return (
    <span className={`inline-flex items-center gap-1 text-sm text-ink ${className}`} aria-label={label} role="img">
      <Star className="h-4 w-4 fill-gold text-gold" aria-hidden="true" />
      <span className="font-semibold" aria-hidden="true">{rating.toFixed(1)}</span>
      {reviewCount !== undefined && <span className="text-muted-dark" aria-hidden="true">({reviewCount})</span>}
    </span>
  )
}
