import { useState, type FormEvent } from 'react'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'

type Tab = 'api' | 'table' | 'doc'
const TABS: { id: Tab; label: string }[] = [
  { id: 'api', label: 'REST API' }, { id: 'table', label: 'CSV / Excel' }, { id: 'doc', label: 'Docs (RAG)' },
]

export function AddConnection({ onChange }: { onChange: () => void }) {
  const [tab, setTab] = useState<Tab>('api')
  const [status, setStatus] = useState<string | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      if (tab === 'api') {
        await api.registerService(String(form.get('name')), String(form.get('url')))
        setStatus('API registered. The API agent will read its OpenAPI spec and logs.')
      } else {
        const file = form.get('file') as File
        const r = tab === 'table' ? await api.uploadTable(file) : await api.uploadDoc(file)
        setStatus('table' in r
          ? `Loaded ${r.rows} rows into ${r.schema}.${r.table} in the Demo database (added sources are read-only).`
          : `Indexed ${r.chunks} chunks.`)
      }
      onChange()
    } catch (err) {
      setStatus(`Failed: ${(err as Error).message}`)
    }
  }

  return (
    <GlassCard>
      <h2 className="text-xl font-semibold">Add a connection</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Connection type">
        {TABS.map((t) => (
          <button key={t.id} type="button" className="chip" aria-pressed={tab === t.id} onClick={() => { setTab(t.id); setStatus(null) }}>
            {t.label}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto]" key={tab}>
        {tab === 'api' ? (
          <>
            <label className="text-sm text-muted">Name<input name="name" className="field mt-1" required pattern="[a-z0-9-]{2,40}" placeholder="orders-api" /></label>
            <label className="text-sm text-muted">Base URL<input name="url" className="field mt-1" required type="url" placeholder="http://orders-api:8000" /></label>
          </>
        ) : (
          <label className="text-sm text-muted sm:col-span-2">
            {tab === 'table' ? 'CSV or Excel file, loaded into the profiled schema' : 'Markdown or text file for the knowledge base'}
            <input name="file" type="file" required className="field mt-1 py-2" accept={tab === 'table' ? '.csv,.xlsx,.xls' : '.md,.txt'} />
          </label>
        )}
        <button type="submit" className="btn self-end">Add</button>
      </form>
      {status && <p className="mt-3 text-sm text-text" role="status">{status}</p>}
    </GlassCard>
  )
}
