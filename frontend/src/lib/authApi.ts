import { json, request } from './api'
import type { Role, User, UserRow } from './auth'

export const authApi = {
  login: (username: string, password: string) =>
    request<{ token: string; user: User }>('/api/auth/login', json('POST', { username, password })),
  me: () => request<User>('/api/auth/me'),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', json('POST')),
  users: () => request<UserRow[]>('/api/users'),
  createUser: (username: string, password: string, role: Role) =>
    request<UserRow>('/api/users', json('POST', { username, password, role })),
  updateUser: (id: number, patch: { role?: Role; active?: boolean; password?: string }) =>
    request<UserRow>(`/api/users/${id}`, json('PATCH', patch)),
}
