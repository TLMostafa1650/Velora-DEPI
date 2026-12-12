import { LayoutDashboard, LogOut, Menu, Settings, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useLogout } from '../../features/auth/hooks/useLogout'
import { publicNavLinks } from '../../lib/navigation'
import type { NavLinkItem } from '../../lib/navigation'
import { Avatar } from '../ui/Avatar'
import { buttonStyles } from '../ui/buttonStyles'
import { DropdownMenu } from '../ui/DropdownMenu'
import type { DropdownItem } from '../ui/DropdownMenu'
import { Logo } from '../ui/Logo'

const desktopLink = ({ isActive }: { isActive: boolean }) =>
  `relative py-1 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:transition-colors ${
    isActive ? 'text-forest after:bg-gold' : 'text-muted-dark after:bg-transparent hover:text-ink'
  }`

const mobileLink = ({ isActive }: { isActive: boolean }) =>
  `block rounded-xl px-4 py-3 text-base font-medium transition-colors ${
    isActive ? 'bg-forest text-ivory' : 'text-ink hover:bg-champagne-light'
  }`

export function Navbar() {
  const { user, status } = useAuth()
  const logout = useLogout()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const links: NavLinkItem[] = user ? [...publicNavLinks, { label: 'Dashboard', to: '/dashboard' }] : publicNavLinks

  const accountItems: DropdownItem[] = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Profile', to: '/dashboard/profile', icon: UserRound },
    { label: 'Settings', to: '/dashboard/settings', icon: Settings },
    { label: 'Log out', onSelect: () => void logout(), icon: LogOut, tone: 'danger', separatorBefore: true },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-champagne bg-ivory/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-10">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={desktopLink}>
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 md:flex">
            {status === 'loading' && <span aria-hidden="true" className="h-10 w-10 animate-pulse rounded-full bg-champagne" />}
            {status === 'unauthenticated' && (
              <>
                <Link to="/login" className={buttonStyles({ variant: 'ghost' })}>Log in</Link>
                <Link to="/register" className={buttonStyles()}>Create account</Link>
              </>
            )}
            {user && (
              <DropdownMenu
                label="Account menu"
                items={accountItems}
                trigger={<Avatar name={user.fullName} src={user.avatarUrl} />}
                header={
                  <>
                    <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                    <p className="truncate text-xs text-muted-dark">{user.email}</p>
                  </>
                }
              />
            )}
          </div>

          <button
            type="button"
            className="rounded-full p-2.5 text-ink transition-colors hover:bg-champagne-light md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div id="mobile-menu" className="border-t border-champagne bg-ivory px-4 pb-5 pt-3 md:hidden">
          <ul className="space-y-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={mobileLink}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-champagne pt-4">
            {user ? (
              <>
                <div className="mb-3 flex items-center gap-3 px-1">
                  <Avatar name={user.fullName} src={user.avatarUrl} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
                    <p className="truncate text-xs text-muted-dark">{user.email}</p>
                  </div>
                </div>
                <ul className="space-y-1">
                  <li><NavLink to="/dashboard/profile" className={mobileLink}>Profile</NavLink></li>
                  <li><NavLink to="/dashboard/settings" className={mobileLink}>Settings</NavLink></li>
                  <li>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="flex w-full items-center gap-2 rounded-xl px-4 py-3 text-left text-base font-medium text-red-800 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-5 w-5" aria-hidden="true" />
                      Log out
                    </button>
                  </li>
                </ul>
              </>
            ) : (
              status === 'unauthenticated' && (
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/login" className={buttonStyles({ variant: 'secondary', fullWidth: true })}>Log in</Link>
                  <Link to="/register" className={buttonStyles({ fullWidth: true })}>Create account</Link>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </header>
  )
}
