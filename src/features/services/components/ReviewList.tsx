import { formatDate } from '../../../lib/date'
import type { ProviderReview } from '../../../types/provider'
import { CATEGORY_LABELS } from '../../events/utils/eventCategories'
import { RatingBadge } from './RatingBadge'

export function ReviewList({ reviews }: { reviews: ProviderReview[] }) {
  if (reviews.length === 0) {
    return <p className="text-sm text-muted-dark">No reviews yet.</p>
  }
  return (
    <ul className="divide-y divide-champagne">
      {reviews.map((review) => (
        <li key={review.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-ink">{review.author}</p>
            <RatingBadge rating={review.rating} />
          </div>
          <p className="mt-0.5 text-xs text-muted-dark">
            {CATEGORY_LABELS[review.eventType]} · {formatDate(review.date)}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ink">{review.comment}</p>
        </li>
      ))}
    </ul>
  )
}
