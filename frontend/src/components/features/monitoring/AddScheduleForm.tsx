import { useState, type FormEvent } from 'react'
import { AGENTS, DETECTION_AGENTS } from '../../../lib/agents'
import { api } from '../../../lib/api'
import type { DataSource } from '../../../lib/types'

// New scheduled check: which source, which agents, how often, and how big a health drop raises an alert.
export function AddScheduleForm({ sources, onAdded }: { sources: DataSource[]; onAdded: () => void }) {
  const [sourceId, setSourceId] = useState(sources.find((s) => s.active)?.id ?? 0)
  const [agents, setAgents] = useState<string[]>(['database'])
  const [every, setEvery] = useState(60)
  const [threshold, setThreshold] = useState(5)
  const [error, setError] = useState<string | null>(null)
  const available = sources.find((s) => s.id === sourceId)?.agents ?? ['database']
  const chosen = agents.filter((a) => available.includes(a))

  const toggle = (id: string) => setAgents((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]))
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api.addSchedule({ source_id: sourceId, agents: chosen.length ? chosen : ['database'], every_minutes: every,
        drop_threshold: threshold })
      setError(null)
      onAdded()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-line p-4 md:grid-cols-[1.2fr_1.4fr_auto_auto_auto] md:items-end">
      <label className="flex flex-col gap-1 text-sm text-muted">
        Data source
        <select className="field" value={sourceId} onChange={(e) => setSourceId(Number(e.target.value))}>
          {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <fieldset className="m-0 flex flex-wrap gap-3 border-0 p-0 text-sm">
        <legend className="mb-1 text-sm text-muted">Agents</legend>
        {DETECTION_AGENTS.map((id) => {
          const off = !available.includes(id)
          return (
            <label key={id} className={`flex items-center gap-2 ${off ? 'opacity-50' : ''}`}>
              <input type="checkbox" disabled={off} checked={!off && agents.includes(id)} onChange={() => toggle(id)} />
              {AGENTS[id].short}
            </label>
          )
        })}
      </fieldset>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Every (minutes)
        <input className="field w-28" type="number" min={5} max={1440} value={every} onChange={(e) => setEvery(Number(e.target.value))} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Alert on drop ≥
        <input className="field w-24" type="number" min={1} max={100} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
      </label>
      <button type="submit" className="btn">Add schedule</button>
      {error && <p role="alert" className="m-0 text-sm text-danger md:col-span-5">{error}</p>}
    </form>
  )
}
