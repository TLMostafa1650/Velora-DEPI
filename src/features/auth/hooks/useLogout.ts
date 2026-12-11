import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth'

/** Logs out and returns to the home page. */
export function useLogout() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  return useCallback(async () => {
    await logout()
    navigate('/', { replace: true })
  }, [logout, navigate])
}
