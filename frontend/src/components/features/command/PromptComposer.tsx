import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'
import { AgentScope } from './AgentScope'
import { SuggestedCommands } from './SuggestedCommands'

export function PromptComposer() {
  const [prompt, setPrompt] = useState('')  // starts empty; a suggestion below fills it in one click
  const [scope, setScope] = useState<string[]>(['database', 'api', 'pipeline'])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [source, setSource] = useState<string>()
  const navigate = useNavigate()

  // An added database with no linked pipeline or API is checked by the Database agent only.
  const [agents, setAgents] = useState<string[] | undefined>()
  useEffect(() => {
    api.sources().then((list) => {
      const active = list.find((s) => s.active)
      if (active && !active.builtin) {
        setSource(active.name)
        const available = active.agents ?? ['database']
        setAgents(available)
        setScope((s) => s.filter((a) => available.includes(a)))
      }
    }).catch(() => undefined)
  }, [])

  const run = async () => {
    setBusy(true)
    try {
      const { id } = await api.startInvestigation(prompt, scope)
      navigate(`/investigation/${id}`)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }

  return (
    <GlassCard className="flex flex-col gap-6">
      <label className="flex flex-col gap-2">
        <span className="text-base font-semibold text-text">Investigation prompt</span>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5}
          placeholder="Describe the problem in plain words, e.g. Car price quotes are failing at the dealerships…"
          className="field min-h-[140px] resize-y py-3 text-base leading-relaxed" />
      </label>
      <AgentScope scope={scope} onChange={setScope} sourceName={source} available={agents} />
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className="btn" onClick={run} disabled={busy || prompt.trim().length < 5 || scope.length === 0}>
          {busy ? 'Starting…' : 'Run investigation →'}
        </button>
        {error && <span role="alert" className="text-sm text-danger">{error}</span>}
      </div>
      <SuggestedCommands onPick={setPrompt} />
    </GlassCard>
  )
}
