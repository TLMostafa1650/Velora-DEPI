import { Link } from 'react-router-dom'
import { APP_NAME } from '../../lib/constants'
import { Ornament } from '../ui/Ornament'

const links = [
  { label: 'Templates', to: '/templates' },
  { label: 'Services', to: '/services' },
  { label: 'My dashboard', to: '/dashboard' },
]

export function Footer() {
  return (
    <footer className="border-t border-champagne px-4 py-10 text-center">
      <Ornament className="mb-3 justify-center" />
      <p className="font-display text-2xl text-forest">{APP_NAME}</p>
      <p className="mt-1 text-sm text-muted-dark">Plan it. Make it memorable.</p>
      <nav aria-label="Footer" className="mt-4 flex justify-center gap-6 text-sm font-medium">
        {links.map((link) => (
          <Link key={link.to} to={link.to} className="text-muted-dark underline-offset-4 transition-colors hover:text-burgundy hover:underline">
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="mt-6 text-xs text-muted-dark">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </p>
    </footer>
  )
}
