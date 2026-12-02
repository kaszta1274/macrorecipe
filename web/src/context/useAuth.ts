import { createContext, useContext } from 'react'
import type { LoginResponse, User } from '../api/types'

export interface AuthContextValue {
  user: User | null
  token: string | null
  loading: boolean
  authNotice: string | null
  setSession: (session: LoginResponse) => void
  updateUser: (user: User) => void
  clearSession: (notice?: string) => void
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
