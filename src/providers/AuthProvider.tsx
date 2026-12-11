import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from '../features/auth/context/auth-context'
import type { AuthContextValue, AuthStatus } from '../features/auth/context/auth-context'
import * as authService from '../services/auth.service'
import type { User } from '../types/user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  // Restore the demo session after a page refresh.
  useEffect(() => {
    let active = true
    authService
      .getSession()
      .catch(() => null)
      .then((restored) => {
        if (!active) return
        setUser(restored)
        setStatus(restored ? 'authenticated' : 'unauthenticated')
      })
    return () => {
      active = false
    }
  }, [])

  const signedIn = useCallback((next: User) => {
    setUser(next)
    setStatus('authenticated')
    return next
  }, [])

  const login = useCallback<AuthContextValue['login']>(async (input) => signedIn(await authService.login(input)), [signedIn])
  const register = useCallback<AuthContextValue['register']>(async (input) => signedIn(await authService.register(input)), [signedIn])

  const logout = useCallback<AuthContextValue['logout']>(async () => {
    await authService.logout()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  const updateProfile = useCallback<AuthContextValue['updateProfile']>(
    async (input) => {
      if (!user) throw new Error('You need to be logged in to update your profile.')
      const updated = await authService.updateProfile(user.id, input)
      setUser(updated)
      return updated
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, register, logout, updateProfile }),
    [user, status, login, register, logout, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
