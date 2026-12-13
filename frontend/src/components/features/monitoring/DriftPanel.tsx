import { useState } from 'react'
import { useAsync } from '../../../hooks/useAsync'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'
import { Notice } from '../../shared/Notice'
import { StatusPill } from '../../shared/StatusPill'

const list = (xs: string[]) => (xs.length ? xs.join(', ') : 'none')

// A one-line, readable summary of what an action returned.
function describe(label: string, r: unknown): string {
  const o = (r ?? {}) as { run?: string | { status: string }; guard?: boolean; status?: string; job?: string }
  if (typeof o.run === 'string') {
    return o.run === 'blocked' ? 'Vendor file paused by the drift guard: nothing was loaded. See the open event below.'
      : `Vendor file loaded (run ${o.run})${o.guard ? '' : ' with the drift guard off, so bad rows may have landed'}.`
  }
  if (o.run && typeof o.run === 'object') return `${label}: columns mapped, job re-run, status ${o.run.status}.`
  if (o.job) return `Drift guard for ${o.job} is now ${(o as { guard?: boolean }).guard ? 'on' : 'off'}.`
  return `${label}: ${o.status ?? 'done'}.`
}

// Drift guard per pipeline (check each vendor file before loading it) and the open drift events to resolve.
export function DriftPanel() {
  const jobs = useAsync(api.pipelineJobs)
  const events = useAsync(api.driftEvents)
  const [note, setNote] = useState<string | null>(null)
  const refresh = () => { void jobs.reload(); void events.reload() }

  const run = async (label: string, call: Promise<unknown>) => {
    try {
      setNote(describe(label, await call))
    } catch (e) {
      setNote(`${label} failed: ${(e as Error).message}`)
    }
    refresh()
  }

  return (
    <GlassCard>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold">Schema drift guard</h2>
          <p className="m-0 mt-1 text-sm text-muted">
            With the guard on, a vendor file whose columns changed is paused <b>before</b> loading: nothing reaches the
            tables, and you decide here whether to map the columns or accept the new schema.
          </p>
        </div>
        <button type="button" className="btn-ghost" onClick={() => void run('Car-sales vendor change', api.carsalesVendorChange())}>
          Simulate vendor file change (car sales)
        </button>
      </div>
      {note && <p role="status" className="m-0 mt-3 text-sm text-text">{note}</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {(jobs.data ?? []).map((j) => (
          <div key={j.job} className="rounded-2xl border border-line p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-text">{j.job}</span>
              <label className="flex items-center gap-2 text-sm text-text">
                <input type="checkbox" className="h-5 w-5" checked={j.guard} onChange={() => void run(`Guard ${j.job}`, api.setGuard(j.job, !j.guard))} />
                Drift guard {j.guard ? 'on' : 'off'}
              </label>
            </div>
            <p className="m-0 mt-2 text-xs text-muted">{j.file} → {j.target} · {j.system}</p>
            <p className="m-0 mt-1 font-mono text-xs text-faint">baseline: {j.baseline.join(', ')}</p>
            {j.last_run && <p className="m-0 mt-2 text-xs">Last run #{j.last_run.id} <StatusPill status={j.last_run.status} /></p>}
          </div>
        ))}
      </div>
      <h3 className="mb-0 mt-6 text-base font-semibold">Open drift events</h3>
      {events.error && <Notice tone="error">{events.error}</Notice>}
      <ul className="m-0 mt-3 flex list-none flex-col gap-3 p-0">
        {(events.data ?? []).map((ev) => (
          <li key={ev.id} className="rounded-2xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold text-text">{ev.kind === 'file' ? `File for ${ev.object}` : `Table ${ev.object}`}</span>
              <span className="text-xs text-faint">{new Date(ev.detected_at).toLocaleString()}</span>
            </div>
            <p className="m-0 mt-2 text-sm text-muted">
              Missing: {list(ev.missing)} · New: {list(ev.added)}{ev.changed.length > 0 && ` · Type changes: ${list(ev.changed)}`}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ev.kind === 'file' && Object.keys(ev.suggestion).length > 0 && (
                <button type="button" className="btn" onClick={() => void run('Map and re-run', api.resolveDrift(ev.id, 'map'))}>
                  Map {Object.entries(ev.suggestion).map(([n, o]) => `${n} → ${o}`).join(', ')} and re-run
                </button>
              )}
              <button type="button" className="chip" onClick={() => void run('Accept', api.resolveDrift(ev.id, 'accept'))}>Accept new schema</button>
              <button type="button" className="chip" onClick={() => void run('Dismiss', api.resolveDrift(ev.id, 'dismiss'))}>Dismiss</button>
            </div>
          </li>
        ))}
        {events.data && !events.data.length && <li className="text-sm text-muted">No open drift events.</li>}
      </ul>
    </GlassCard>
  )
}
