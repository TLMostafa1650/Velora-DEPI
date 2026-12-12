import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { useFavorites } from '../hooks/useFavorites'

interface FavoriteButtonProps {
  providerId: string
  providerName: string
  /** `icon` is a round button for cards. `labeled` shows text next to the heart. */
  variant?: 'icon' | 'labeled'
  className?: string
}

export function FavoriteButton({ providerId, providerName, variant = 'icon', className = '' }: FavoriteButtonProps) {
  const { user } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const navigate = useNavigate()
  const location = useLocation()
  const [failed, setFailed] = useState(false)
  const saved = isFavorite(providerId)

  useEffect(() => {
    if (!failed) return
    const timer = setTimeout(() => setFailed(false), 4000)
    return () => clearTimeout(timer)
  }, [failed])

  const onClick = () => {
    if (!user) {
      // Guests log in first, then come back to this page.
      navigate('/login', { state: { from: location } })
      return
    }
    setFailed(false)
    toggleFavorite(providerId).catch(() => setFailed(true))
  }

  const label = saved ? `Remove ${providerName} from favorites` : `Save ${providerName} to favorites`
  const heart = (
    <Heart
      className={`h-[18px] w-[18px] transition-colors ${saved ? 'fill-burgundy text-burgundy' : 'text-ink'}`}
      aria-hidden="true"
    />
  )

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={saved}
        aria-label={label}
        title={user ? (saved ? 'Remove from favorites' : 'Save to favorites') : 'Log in to save favorites'}
        className={
          variant === 'icon'
            ? `flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-soft backdrop-blur transition hover:bg-white ${failed ? 'ring-2 ring-red-700' : ''} ${className}`
            : `inline-flex items-center justify-center gap-2 rounded-full border bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-burgundy hover:text-burgundy ${failed ? 'border-red-700' : 'border-champagne-dark'} ${className}`
        }
      >
        {heart}
        {variant === 'labeled' && <span aria-hidden="true">{saved ? 'Saved' : 'Save'}</span>}
      </button>
      {failed && (
        <span role="alert" className="sr-only">
          We could not update your favorites. Please try again.
        </span>
      )}
    </>
  )
}
