import { createContext, useContext } from 'react'
import type { User } from '../lib/auth'

export interface AuthState {
  user: User | null
  checking: boolean
  signIn: (username: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

// Who is signed in; filled by AuthProvider.
export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
