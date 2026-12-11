import { Building2, Camera, Flower2, Music, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ProviderCategory } from '../../../types/provider'

export interface CategoryMeta {
  label: string
  description: string
  icon: LucideIcon
  /** Label for the headcount field on booking requests. */
  headcountLabel: string
  /** Tailwind classes for the placeholder image shown when a provider has no photo. */
  surface: string
}

// Record<ProviderCategory, ...> forces an entry for every category.
export const CATEGORY_META: Record<ProviderCategory, CategoryMeta> = {
  venue: {
    label: 'Venues & Halls',
    description: 'Ballrooms, gardens and rooftops for every guest list.',
    icon: Building2,
    headcountLabel: 'Expected guests',
    surface: 'from-forest to-forest-dark text-gold-light',
  },
  photography: {
    label: 'Photography & Videography',
    description: 'Photographers and film-makers who keep every moment.',
    icon: Camera,
    headcountLabel: 'Expected guests',
    surface: 'from-burgundy to-burgundy-dark text-champagne-light',
  },
  decoration: {
    label: 'Decorations & Flowers',
    description: 'Florists and stylists who dress your event.',
    icon: Flower2,
    headcountLabel: 'Expected guests',
    surface: 'from-gold to-champagne-dark text-forest-dark',
  },
  entertainment: {
    label: 'DJs & Entertainment',
    description: 'DJs, live bands and sound for the dance floor.',
    icon: Music,
    headcountLabel: 'Expected guests',
    surface: 'from-forest-dark to-burgundy text-gold-light',
  },
  makeup: {
    label: 'Makeup Artists',
    description: 'Bridal and occasion makeup, in studio or at home.',
    icon: Sparkles,
    headcountLabel: 'People needing makeup',
    surface: 'from-burgundy-tint to-champagne text-burgundy-dark',
  },
}

export const PROVIDER_CATEGORIES = Object.keys(CATEGORY_META) as ProviderCategory[]

export function isProviderCategory(value: string): value is ProviderCategory {
  return PROVIDER_CATEGORIES.includes(value as ProviderCategory)
}
