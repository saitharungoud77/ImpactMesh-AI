import type { EtlRun } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'

// Shows the failed run and, after the pipeline fix is approved, the re-run turning green.
export function PipelineRuns({ job, runs }: { job: string; runs: EtlRun[] }) {
  return (
    <GlassCard>
      <h2 className="text-lg font-semibold">Pipeline · {job}</h2>
      <ol className="mt-4 flex list-none flex-col gap-3 p-0">
        {runs.slice(0, 3).map((r) => (
          <li key={r.id} className="rounded-2xl border border-line p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-text">Run #{r.id} · {new Date(r.started_at).toLocaleTimeString()}</span>
              <StatusPill status={r.status} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs">
              {r.steps.map((s, i) => (
                <span key={s.step} className={s.status === 'ok' ? 'text-ok' : 'text-danger'} title={s.detail}>
                  {s.status === 'ok' ? '✓' : '✕'} {s.step}{i < r.steps.length - 1 ? ' →' : ''}
                </span>
              ))}
            </div>
            {r.error && <p className="mb-0 mt-2 text-xs text-muted">{r.error}</p>}
          </li>
        ))}
        {!runs.length && <li className="text-sm text-muted">No runs yet.</li>}
      </ol>
    </GlassCard>
  )
}
