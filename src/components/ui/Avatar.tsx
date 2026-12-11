import { useState } from 'react'

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl'

interface AvatarProps {
  name: string
  src?: string
  size?: AvatarSize
  className?: string
}

const sizes: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
  xl: 'h-28 w-28 text-3xl',
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(src) && failedSrc !== src
  const base = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-2 ring-gold/50 ${sizes[size]} ${className}`

  if (showImage) {
    return <img src={src} alt={`${name}’s profile photo`} onError={() => setFailedSrc(src ?? null)} className={`${base} object-cover`} />
  }
  return (
    <span role="img" aria-label={name} className={`${base} bg-forest font-display font-medium text-ivory`}>
      <span aria-hidden="true">{getInitials(name)}</span>
    </span>
  )
}
