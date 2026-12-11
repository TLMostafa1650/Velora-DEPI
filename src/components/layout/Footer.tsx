import { APP_NAME } from '../../lib/constants'
import { Ornament } from '../ui/Ornament'

export function Footer() {
  return (
    <footer className="border-t border-champagne px-4 py-8 text-center">
      <Ornament className="mb-3 justify-center" />
      <p className="font-display text-lg text-forest">{APP_NAME}</p>
      <p className="mt-1 text-sm text-muted-dark">
        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
      </p>
    </footer>
  )
}
