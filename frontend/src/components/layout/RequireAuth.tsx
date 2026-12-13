import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Notice } from '../shared/Notice'
import { useAuth } from '../../hooks/useAuth'

// Every page but Discover sits behind sign-in; the page asked for is remembered and opened after signing in.
export function RequireAuth() {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) return <Notice>Checking sign-in…</Notice>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}
