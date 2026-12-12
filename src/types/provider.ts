import type { EventCategory } from './event'

export type ProviderCategory = 'venue' | 'photography' | 'decoration' | 'entertainment' | 'makeup'

export interface ServicePackage {
  id: string
  name: string
  description: string
  /** Estimated price in EGP. The provider confirms the final quote. */
  price: number
  features: string[]
}

export interface ProviderReview {
  id: string
  author: string
  /** 1 to 5 */
  rating: number
  comment: string
  /** Format: YYYY-MM-DD */
  date: string
  eventType: EventCategory
}

export interface ServiceProvider {
  id: string
  name: string
  category: ProviderCategory
  /** Short summary shown on cards. */
  description: string
  /** Image URL. Empty string falls back to a branded placeholder. */
  image: string
  rating: number
  /** Lowest package price, in EGP. */
  startingPrice: number
  /** Display location, e.g. "Smouha, Alexandria". */
  location: string

  tagline: string
  /** Longer profile text shown on the details page. */
  about: string
  reviewCount: number
  /** What `startingPrice` is charged for, e.g. "per event". */
  priceUnit: string
  yearsExperience: number
  responseTime: string
  languages: string[]
  verified: boolean
  /** Maximum number of guests. Venues only. */
  capacity?: number
  /** Extra search keywords. */
  tags: string[]
  /** What the provider offers. */
  services: string[]
  highlights: string[]
  packages: ServicePackage[]
  /** A few recent reviews. `reviewCount` is the total. */
  reviews: ProviderReview[]
  /** Dates (YYYY-MM-DD) that are already taken, besides confirmed bookings. */
  unavailableDates: string[]
}
