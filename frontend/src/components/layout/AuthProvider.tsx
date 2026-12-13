import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AuthContext } from '../../hooks/useAuth'
import { getToken, setToken, SIGNED_OUT, type User } from '../../lib/auth'
import { authApi } from '../../lib/authApi'

// Knows who is signed in. Checks the saved token once on start; any 401 later signs the user out.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!getToken()) { setChecking(false); return }
      authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setChecking(false))
    }, 0)
    const out = () => setUser(null)
    window.addEventListener(SIGNED_OUT, out)
    return () => { clearTimeout(timer); window.removeEventListener(SIGNED_OUT, out) }
  }, [])

  const signIn = useCallback(async (username: string, password: string) => {
    const { token, user: who } = await authApi.login(username, password)
    setToken(token)
    setUser(who)
  }, [])

  const signOut = useCallback(async () => {
    await authApi.logout().catch(() => undefined)
    setToken(null)
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, checking, signIn, signOut }}>{children}</AuthContext.Provider>
}
