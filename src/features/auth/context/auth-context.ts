import { createContext } from 'react'
import type { LoginInput, ProfileUpdateInput, RegisterInput, User } from '../../../types/user'

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  login: (input: LoginInput) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  logout: () => Promise<void>
  updateProfile: (input: ProfileUpdateInput) => Promise<User>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
