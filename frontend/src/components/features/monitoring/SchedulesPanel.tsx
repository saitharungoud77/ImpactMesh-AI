import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAsync } from '../../../hooks/useAsync'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'
import { Notice } from '../../shared/Notice'
import { AddScheduleForm } from './AddScheduleForm'
import { HealthSparkline } from './HealthSparkline'

const REFRESH_MS = 15000

// Scheduled checks: each runs an investigation on its source every N minutes and keeps the health trend.
export function SchedulesPanel() {
  const schedules = useAsync(api.schedules)
  const sources = useAsync(api.sources)
  const [busy, setBusy] = useState<number | null>(null)
  const { reload } = schedules

  useEffect(() => {
    const timer = window.setInterval(() => void reload(), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [reload])

  const act = async (id: number, call: Promise<unknown>) => {
    setBusy(id)
    try {
      await call
    } finally {
      setBusy(null)
      void reload()
    }
  }

  return (
    <GlassCard>
      <h2 className="text-xl font-semibold">Scheduled checks</h2>
      <p className="m-0 mt-1 text-sm text-muted">
        ImpactMesh investigates on its own and raises an alert (the bell, top right) when health drops by your
        threshold, new API or pipeline failures appear, or a table's columns change.
      </p>
      <div className="mt-4">{sources.data && <AddScheduleForm sources={sources.data} onAdded={() => void reload()} />}</div>
      {schedules.error && <Notice tone="error">{schedules.error}</Notice>}
      <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
        {(schedules.data ?? []).map((s) => {
          const last = s.history[s.history.length - 1]
          return (
            <li key={s.id} className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line p-4 ${s.enabled ? '' : 'opacity-60'}`}>
              <div className="min-w-[220px]">
                <p className="m-0 font-semibold text-text">{s.source_name}</p>
                <p className="m-0 mt-1 text-sm text-muted">
                  Every {s.every_minutes} min · {s.agents.join(', ')} · alert on drop ≥ {s.drop_threshold}
                </p>
                <p className="m-0 mt-1 text-xs text-faint">
                  {s.last_run_at ? `Last run ${new Date(s.last_run_at).toLocaleString()}` : 'Not run yet'}
                  {last && <> · <Link to={`/report/${last.investigation_id}`}>latest report</Link></>}
                </p>
              </div>
              <HealthSparkline points={s.history} />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="chip" disabled={busy === s.id} onClick={() => void act(s.id, api.runSchedule(s.id))}>
                  {busy === s.id ? 'Starting…' : 'Run now'}
                </button>
                <button type="button" className="chip" aria-pressed={s.enabled}
                  onClick={() => void act(s.id, api.toggleSchedule(s.id, !s.enabled))}>{s.enabled ? 'Pause' : 'Resume'}</button>
                <button type="button" className="chip" aria-label={`Delete schedule for ${s.source_name}`}
                  onClick={() => void act(s.id, api.deleteSchedule(s.id))}>Delete</button>
              </div>
            </li>
          )
        })}
        {schedules.data && !schedules.data.length && <li className="text-sm text-muted">No scheduled checks yet.</li>}
      </ul>
    </GlassCard>
  )
}
