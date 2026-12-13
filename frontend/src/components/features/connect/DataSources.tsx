import { useState } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { api } from '../../../lib/api'
import type { DataSource } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'
import { AddSourceForm } from './AddSourceForm'

const where = (s: DataSource) => (s.builtin ? `from backend/.env · schema ${s.schema}` : `${s.host}:${s.port} / ${s.dbname} · schema ${s.schema} · user ${s.username}`)

// Pick which database the agents investigate. Reads go through the read-only MCP server.
export function DataSources({ onChange }: { onChange: () => void }) {
  const { data, error, reload } = useAsync(api.sources)
  const [adding, setAdding] = useState(false)
  const changed = () => { void reload(); onChange() }
  const act = async (call: Promise<unknown>) => { await call; changed() }

  return (
    <GlassCard>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Data sources</h2>
          <p className="m-0 mt-1 text-sm text-muted">The active source is what the Database agent investigates. Added sources are read-only.</p>
        </div>
        <button type="button" className="btn-ghost" onClick={() => setAdding((a) => !a)}>{adding ? 'Close' : '+ Add database'}</button>
      </div>
      {adding && <div className="mt-5 rounded-2xl border border-line p-4"><AddSourceForm onSaved={() => { setAdding(false); changed() }} /></div>}
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <ul className="m-0 mt-5 flex list-none flex-col gap-2 p-0">
        {data?.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <div className="min-w-0">
              <p className="m-0 font-semibold text-text">{s.name}</p>
              <p className="m-0 break-words text-sm text-muted">{where(s)}</p>
            </div>
            <div className="flex items-center gap-2">
              {s.active ? <StatusPill status="healthy" label="Active" /> : (
                <button type="button" className="chip" onClick={() => void act(api.activateSource(s.id))}>Use this</button>
              )}
              {!s.builtin && (
                <button type="button" className="chip" aria-label={`Remove ${s.name}`} onClick={() => void act(api.deleteSource(s.id))}>Remove</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </GlassCard>
  )
}
