import type { ReactNode } from 'react'
import { Logo } from '../../../components/ui/Logo'

interface AuthShellProps {
  title: string
  subtitle: string
  children: ReactNode
  /** Secondary line under the form, e.g. a link to the other auth page. */
  footer?: ReactNode
}

// Small lights strung along the arch, like a wedding canopy.
const LIGHTS = Array.from({ length: 11 }, (_, index) => {
  const angle = Math.PI + (index / 10) * Math.PI
  return { x: 160 + 120 * Math.cos(angle), y: 170 + 120 * Math.sin(angle) }
})

function ArchArt() {
  return (
    <svg viewBox="0 0 320 400" className="mx-auto w-full max-w-xs" fill="none" aria-hidden="true">
      <path d="M40 380V170a120 120 0 0 1 240 0v210" stroke="#C5A46D" strokeWidth="1.5" />
      <path d="M64 380V170a96 96 0 0 1 192 0v210" stroke="#C5A46D" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M88 380V170a72 72 0 0 1 144 0v210" stroke="#C5A46D" strokeOpacity="0.3" strokeWidth="1" />
      {LIGHTS.map((light, index) => (
        <circle key={index} cx={light.x} cy={light.y} r={index % 2 === 0 ? 3.5 : 2.5} fill="#E9DBBE" fillOpacity={index % 2 === 0 ? 0.95 : 0.6} />
      ))}
      <path d="M20 380h280" stroke="#C5A46D" strokeOpacity="0.5" />
    </svg>
  )
}

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="on-dark relative hidden flex-col justify-between overflow-hidden bg-forest p-12 lg:flex">
        <Logo tone="light" />
        <ArchArt />
        <div>
          <p className="font-display text-4xl font-medium leading-tight text-ivory">Every celebration begins with a plan.</p>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-ivory/75">
            Keep your events, bookings and favorite vendors together in one calm place.
          </p>
        </div>
      </aside>

      <main className="flex flex-col px-4 py-6 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-base text-muted-dark">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <p className="mt-8 text-center text-sm text-muted-dark">{footer}</p>}
        </div>
      </main>
    </div>
  )
}
