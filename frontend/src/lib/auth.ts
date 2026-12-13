// The sign-in token lives in this browser only; the backend keeps just its hash and expires it.
export type Role = 'viewer' | 'reviewer' | 'admin'
export interface User { id: number; username: string; role: Role }
export interface UserRow extends User { active: boolean; created_at: string; last_login: string | null }

const KEY = 'impactmesh-token'
export const SIGNED_OUT = 'impactmesh-signed-out'

export function getToken(): string | null {
  try { return localStorage.getItem(KEY) } catch { return null }
}

export function setToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(KEY, token)
    else localStorage.removeItem(KEY)
  } catch { /* storage blocked: the session lasts until the page closes */ }
}

// Called when the backend answers 401: forget the token and let the app show the sign-in page.
export function signedOut(): void {
  setToken(null)
  window.dispatchEvent(new Event(SIGNED_OUT))
}

const RANK: Record<Role, number> = { viewer: 0, reviewer: 1, admin: 2 }

// Mirrors the backend's rule; the backend still checks every request.
export const can = (user: User | null, need: Role): boolean => (user ? RANK[user.role] >= RANK[need] : false)

export const ROLE_HELP: Record<Role, string> = {
  viewer: 'Can look at every page; cannot run, approve or change anything.',
  reviewer: 'Can investigate, approve fixes and loads, and run checks.',
  admin: 'Everything, plus data sources, settings and users.',
}
