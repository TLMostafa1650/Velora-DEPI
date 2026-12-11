import { useState } from 'react'
import type { ProviderCategory } from '../../../types/provider'
import { CATEGORY_META } from '../utils/categories'

interface ProviderImageProps {
  name: string
  category: ProviderCategory
  image?: string
  className?: string
  /** Icon size classes for the placeholder. */
  iconClassName?: string
}

/** The provider's photo, or a branded placeholder when there is none (or it fails to load). */
export function ProviderImage({ name, category, image, className = '', iconClassName = 'h-12 w-12' }: ProviderImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const meta = CATEGORY_META[category]
  const Icon = meta.icon

  if (image && failedSrc !== image) {
    return (
      <img
        src={image}
        alt=""
        loading="lazy"
        onError={() => setFailedSrc(image)}
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${meta.surface} ${className}`}
    >
      <span className="absolute -right-8 -top-8 h-32 w-32 rotate-45 border border-current opacity-20" />
      <span className="absolute -bottom-10 -left-6 h-28 w-28 rotate-45 border border-current opacity-20" />
      <Icon className={`relative ${iconClassName}`} strokeWidth={1.25} />
      <span className="sr-only">{name}</span>
    </div>
  )
}
