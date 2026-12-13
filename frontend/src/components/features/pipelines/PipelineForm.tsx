import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../../../lib/api'
import type { TableInfo } from '../../../lib/pipelineTypes'
import { pipelinesApi } from '../../../lib/pipelinesApi'
import type { DataSource } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'

// New pipeline: which database and table it loads into, which columns a file must have, the unique key,
// and which columns must never be empty. Columns come from the real table, so nothing is typed by hand.
export function PipelineForm({ onCreated, onCancel }: { onCreated: (id: number) => void; onCancel: () => void }) {
  const [sources, setSources] = useState<DataSource[]>([])
  const [sourceId, setSourceId] = useState<number | null>(null)
  const [tables, setTables] = useState<TableInfo[]>([])
  const [table, setTable] = useState('')
  const [name, setName] = useState('')
  const [columns, setColumns] = useState<string[]>([])
  const [key, setKey] = useState('')
  const [required, setRequired] = useState<string[]>([])
  const [watch, setWatch] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const meta = tables.find((t) => t.table === table)

  useEffect(() => {
    api.sources().then((list) => {
      setSources(list)
      setSourceId((list.find((s) => s.active) ?? list[0])?.id ?? 0)
    }).catch((e: Error) => setError(`Could not load the databases: ${e.message}`)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (sourceId === null) return
    pipelinesApi.tables(sourceId).then((t) => { setTables(t); setError(null) })
      .catch((e: Error) => setError(`Could not read the tables of that database: ${e.message}`))
  }, [sourceId])

  const pickTable = (t: string) => {
    const cols = tables.find((x) => x.table === t)?.columns ?? []
    setTable(t)
    setColumns(cols.map((c) => c.name))
    setKey(cols[0]?.name ?? '')
    setRequired(cols.filter((c) => !c.nullable).map((c) => c.name))
    if (!name) setName(`load_${t}`.toLowerCase().replace(/[^a-z0-9_]/g, '_'))
  }
  const toggle = (list: string[], set: (v: string[]) => void, c: string) =>
    set(list.includes(c) ? list.filter((x) => x !== c) : [...list, c])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (sourceId === null) return
    try {
      const { id } = await pipelinesApi.create({ name, source_id: sourceId, target_table: table, key_column: key,
        columns, required: required.filter((c) => columns.includes(c)), watch_inbox: watch })
      onCreated(id)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <GlassCard>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">New pipeline</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm text-muted">Database
            <select className="field" value={sourceId ?? ''} onChange={(e) => { setSourceId(Number(e.target.value)); setTable('') }}>
              {loading && <option value="">Loading databases…</option>}
              {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">Target table
            <select className="field" value={table} onChange={(e) => pickTable(e.target.value)} required>
              <option value="" disabled>{sourceId !== null && !tables.length && !error ? 'Loading tables…' : 'Choose a table'}</option>
              {tables.map((t) => <option key={t.table} value={t.table}>{t.table}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm text-muted">Pipeline name
            <input className="field" value={name} onChange={(e) => setName(e.target.value)} required
              pattern="[a-z][a-z0-9_]{2,40}" title="lowercase letters, digits and _ (3-41 characters)" />
          </label>
        </div>
        {meta && (
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-sm">
              <thead className="text-left text-muted"><tr>
                <th className="p-3">Column</th><th className="p-3">Type</th><th className="p-3">Expected in file</th>
                <th className="p-3">Unique key</th><th className="p-3">Must not be empty</th></tr></thead>
              <tbody>
                {meta.columns.map((c) => (
                  <tr key={c.name} className="border-t border-line">
                    <td className="p-3 font-mono text-text">{c.name}</td>
                    <td className="p-3 text-muted">{c.type}</td>
                    <td className="p-3"><input type="checkbox" aria-label={`${c.name} expected`} checked={columns.includes(c.name)}
                      onChange={() => toggle(columns, setColumns, c.name)} /></td>
                    <td className="p-3"><input type="radio" name="key" aria-label={`${c.name} is the key`} checked={key === c.name}
                      onChange={() => setKey(c.name)} /></td>
                    <td className="p-3"><input type="checkbox" aria-label={`${c.name} required`} checked={required.includes(c.name)}
                      onChange={() => toggle(required, setRequired, c.name)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <label className="flex items-center gap-2 text-sm text-text">
          <input type="checkbox" checked={watch} onChange={() => setWatch(!watch)} />
          Watch an inbox folder: files dropped there are checked automatically (you still approve each load)
        </label>
        {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn" disabled={!table || !key || !columns.length}>Create pipeline</button>
          <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </GlassCard>
  )
}
