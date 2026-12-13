import { useState } from 'react'
import { api } from '../../../lib/api'
import type { Validation } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'

interface Props {
  invId: string
  validation: Validation | null
  saved: boolean
  onChange: () => void
  checks?: string
}

export function ValidationPanel({ invId, validation, saved, onChange, checks }: Props) {
  const [busy, setBusy] = useState(false)
  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    try { await fn(); onChange() } finally { setBusy(false) }
  }
  return (
    <GlassCard>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Before and after</h2>
          <p className="m-0 text-sm text-muted">The agents re-scan what this investigation covered: {checks || 'the database, API logs and pipeline'}.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn" disabled={busy} onClick={() => run(() => api.validate(invId))}>Re-scan and validate</button>
          <button type="button" className="btn-ghost" disabled={busy || saved} onClick={() => run(() => api.saveToKnowledge(invId))}>
            {saved ? 'Saved to knowledge base' : 'Save to knowledge base'}
          </button>
        </div>
      </div>
      {validation && (
        <>
          <p className="mt-4 text-text">Health score {validation.health_before} → <strong className="text-ok">{validation.health_after}</strong>{validation.pipeline_status !== 'not checked' && ` · pipeline ${validation.pipeline_status}`}</p>
          {(validation.open_fixes ?? 0) > 0 && (
            <p className="m-0 mt-1 text-sm text-warn">
              {validation.open_fixes} fix{validation.open_fixes === 1 ? '' : 'es'} still open (−{validation.open_penalty} points).
              Approve, run by hand or reject {validation.open_fixes === 1 ? 'it' : 'them'}, then re-scan.
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-faint"><tr><th className="py-2 font-medium">Check</th><th className="text-right font-medium">Before</th><th className="text-right font-medium">After</th><th className="pl-4 font-medium">Result</th></tr></thead>
              <tbody>
                {validation.rows.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-2.5 text-text2">{r.check}</td>
                    <td className="text-right font-mono">{r.before}</td>
                    <td className="text-right font-mono">{r.after}</td>
                    <td className="pl-4"><StatusPill status={r.result} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </GlassCard>
  )
}
