import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ActivityFeed } from '../components/features/investigation/ActivityFeed'
import { AgentGraph } from '../components/features/investigation/AgentGraph'
import { agentStates } from '../components/features/investigation/agentStatus'
import { RunHeader } from '../components/features/investigation/RunHeader'
import { Notice } from '../components/shared/Notice'
import { useAgentEvents, useInvestigationId } from '../hooks/useInvestigation'
import { api } from '../lib/api'
import type { Investigation } from '../lib/types'

export default function InvestigationPage() {
  const { id, loading } = useInvestigationId()
  const events = useAgentEvents(id)
  const [inv, setInv] = useState<Investigation | null>(null)
  const finished = events.some((e) => e.kind === 'done' || e.kind === 'error')

  useEffect(() => {
    if (id) api.investigation(id).then(setInv).catch(() => setInv(null))
  }, [id, finished])

  if (loading) return <Notice>Loading…</Notice>
  if (!id) return <Notice>No investigation yet. <Link to="/command">Start one in the Command Center.</Link></Notice>

  const states = agentStates(events, finished)
  const done = Object.values(states).filter((s) => s.status === 'done' || s.status === 'skipped').length
  const status = finished ? (events.some((e) => e.kind === 'error') ? 'failed' : 'completed') : 'running'
  return (
    <>
      <RunHeader id={id} prompt={inv?.prompt ?? ''} status={status} progress={Math.round((done / 6) * 100)} />
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="overflow-x-auto">
          <AgentGraph states={states} />
        </div>
        <ActivityFeed events={events} />
      </div>
    </>
  )
}
