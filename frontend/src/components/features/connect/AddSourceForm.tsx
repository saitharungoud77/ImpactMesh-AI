import { useState } from 'react'
import { api } from '../../../lib/api'
import type { SourceInput, SourceTest } from '../../../lib/types'

const EMPTY: SourceInput = { name: '', host: 'localhost', port: 5432, dbname: '', username: '', password: '', schema: 'public' }
const FIELDS: { key: keyof SourceInput; label: string; type?: string; hint?: string }[] = [
  { key: 'name', label: 'Name', hint: 'e.g. Car sales' }, { key: 'host', label: 'Host' }, { key: 'port', label: 'Port', type: 'number' },
  { key: 'dbname', label: 'Database' }, { key: 'username', label: 'User' }, { key: 'password', label: 'Password', type: 'password' },
  { key: 'schema', label: 'Schema', hint: 'public' },
]

// Test first (MCP lists the tables), then save; the new source becomes the active one.
export function AddSourceForm({ onSaved }: { onSaved: () => void }) {
  const [form, setForm] = useState<SourceInput>(EMPTY)
  const [result, setResult] = useState<SourceTest | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (key: keyof SourceInput, value: string) =>
    setForm((f) => ({ ...f, [key]: key === 'port' ? Number(value) : value }))

  const run = async (save: boolean) => {
    setBusy(true)
    setResult(null)
    try {
      const r = await (save ? api.addSource(form) : api.testSource(form))
      setResult(r)
      if (save && r.ok) {
        setForm(EMPTY)
        onSaved()
      }
    } catch (e) {
      setResult({ ok: false, error: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); void run(true) }}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-1 text-sm text-muted">
            {f.label}
            <input className="field" type={f.type ?? 'text'} value={String(form[f.key])} placeholder={f.hint}
              required={f.key !== 'password'} onChange={(e) => set(f.key, e.target.value)} />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-ghost" disabled={busy} onClick={() => void run(false)}>Test connection</button>
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Connecting…' : 'Save and use'}</button>
        {result && (
          <p role="status" className={`m-0 text-sm ${result.ok ? 'text-ok' : 'text-danger'}`}>
            {result.ok ? `Connected through MCP · ${result.tables?.length ?? 0} tables found` : result.error}
          </p>
        )}
      </div>
    </form>
  )
}
