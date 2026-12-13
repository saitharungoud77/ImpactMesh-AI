import { useState } from 'react'
import { api } from '../../../lib/api'
import type { Connections, TablePreview } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'

const cell = (v: unknown) => (v === null || v === undefined ? 'NULL' : typeof v === 'object' ? JSON.stringify(v) : String(v))

// Look inside the active source: pick a table, see its columns and first 50 rows (read-only, via MCP).
export function TableBrowser({ postgres }: { postgres: Connections['postgres'] }) {
  const [preview, setPreview] = useState<TablePreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const open = async (table: string) => {
    setError(null)
    try { setPreview(await api.browseTable(table)) } catch (e) { setError((e as Error).message) }
  }
  if (!postgres.ok || !postgres.tables?.length) return null

  return (
    <GlassCard>
      <h2 className="text-lg font-semibold">Browse {postgres.source?.name ?? 'data'} · {postgres.schema}</h2>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Tables">
        {postgres.tables.map((t) => (
          <button key={t.table} type="button" className="chip" aria-pressed={preview?.table === t.table} onClick={() => void open(t.table)}>
            {t.table}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      {preview && (
        <div className="mt-5">
          <p className="m-0 text-sm text-muted">{preview.table}: showing {preview.rows.length} of {preview.total} rows · {preview.columns.length} columns</p>
          <div className="mt-3 max-h-[480px] overflow-auto rounded-xl border border-line">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-band text-band-text">
                <tr>{preview.columns.map((c) => <th key={c.name} className="whitespace-nowrap px-3 py-2 font-semibold">{c.name}<span className="ml-1 font-normal text-band-muted">{c.type}</span></th>)}</tr>
              </thead>
              <tbody className="font-mono text-xs">
                {preview.rows.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    {preview.columns.map((c) => <td key={c.name} className="whitespace-nowrap px-3 py-2 text-text2">{cell(r[c.name])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </GlassCard>
  )
}
