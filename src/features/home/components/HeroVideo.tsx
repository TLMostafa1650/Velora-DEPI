import { useEffect, useRef } from 'react'

/**
 * Looping, muted background video. It stays still for people who prefer reduced motion,
 * and the poster shows while the video loads or if it cannot play.
 * Replace the files in /public/videos to use your own footage.
 */
export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video || typeof window.matchMedia !== 'function') return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      if (query.matches) video.pause()
      else void video.play?.()?.catch(() => undefined)
    }
    sync()
    query.addEventListener?.('change', sync)
    return () => query.removeEventListener?.('change', sync)
  }, [])

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-forest-dark">
      <video
        ref={ref}
        className="h-full w-full scale-105 object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/videos/hero-poster.jpg"
        tabIndex={-1}
      >
        <source src="/videos/hero.webm" type="video/webm" />
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-forest-dark/60 via-forest-dark/35 to-forest-dark/85" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(27,42,38,0.55)_100%)]" />
    </div>
  )
}
