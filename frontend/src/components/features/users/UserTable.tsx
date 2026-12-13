import { useState } from 'react'
import type { Role, UserRow } from '../../../lib/auth'
import { authApi } from '../../../lib/authApi'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'

// Change a role, switch an account off or on, or set a new password. Admins cannot lock themselves out.
export function UserTable({ users, me, onChange }: { users: UserRow[]; me: number; onChange: () => void }) {
  const [error, setError] = useState<string | null>(null)

  const update = async (id: number, patch: { role?: Role; active?: boolean; password?: string }) => {
    setError(null)
    try {
      await authApi.updateUser(id, patch)
      onChange()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const resetPassword = (u: UserRow) => {
    const password = window.prompt(`New password for ${u.username} (8+ characters, letters with numbers or symbols)`)
    if (password) void update(u.id, { password })
  }

  return (
    <GlassCard>
      <h2 className="m-0 text-lg font-semibold">Users</h2>
      {error && <p role="alert" className="m-0 mt-2 text-sm text-danger">{error}</p>}
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-faint">
            <tr><th className="py-2">User</th><th>Role</th><th>Status</th><th>Last sign-in</th><th /></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="py-3 font-semibold text-text">{u.username}{u.id === me && ' (you)'}</td>
                <td>
                  <select className="field py-1" value={u.role} disabled={u.id === me}
                    onChange={(e) => void update(u.id, { role: e.target.value as Role })}>
                    <option value="viewer">viewer</option><option value="reviewer">reviewer</option><option value="admin">admin</option>
                  </select>
                </td>
                <td><StatusPill status={u.active ? 'success' : 'rejected'} label={u.active ? 'active' : 'off'} /></td>
                <td className="text-muted">{u.last_login ? new Date(u.last_login).toLocaleString() : 'never'}</td>
                <td className="flex flex-wrap justify-end gap-2 py-2">
                  <button type="button" className="btn-ghost" onClick={() => resetPassword(u)}>New password</button>
                  {u.id !== me && (
                    <button type="button" className="btn-ghost" onClick={() => void update(u.id, { active: !u.active })}>
                      {u.active ? 'Switch off' : 'Switch on'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
