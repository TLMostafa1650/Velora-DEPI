export type UserRole = 'customer'

export interface User {
  id: string
  fullName: string
  email: string
  phone?: string
  /** Image URL or data URL. */
  avatarUrl?: string
  role: UserRole
  /** ISO timestamp. */
  createdAt: string
}

export interface LoginInput {
  email: string
  password: string
  remember: boolean
}

export interface RegisterInput {
  fullName: string
  email: string
  password: string
}

export interface ProfileUpdateInput {
  fullName: string
  phone?: string
  avatarUrl?: string | null
}
