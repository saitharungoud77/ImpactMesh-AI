import { useState, type FormEvent } from 'react'
import { ROLE_HELP, type Role } from '../../../lib/auth'
import { authApi } from '../../../lib/authApi'
import { GlassCard } from '../../shared/GlassCard'

export function AddUserForm({ onAdded }: { onAdded: () => void }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('reviewer')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await authApi.createUser(username, password, role)
      setUsername('')
      setPassword('')
      onAdded()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <GlassCard>
      <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4">
        <h2 className="m-0 text-lg font-semibold">Add a user</h2>
        <label className="flex flex-col gap-1.5 text-sm text-muted">Username or email
          <input className="field" required value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">Password (8+ characters, letters with numbers or symbols)
          <input className="field" type="password" autoComplete="new-password" required minLength={8} value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">Role
          <select className="field" value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {(Object.keys(ROLE_HELP) as Role[]).map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <span className="text-xs text-faint">{ROLE_HELP[role]}</span>
        </label>
        {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Adding…' : 'Add user'}</button>
      </form>
    </GlassCard>
  )
}
