import type { AgentEvent, AgentId } from '../../../lib/types'

export type NodeStatus = 'waiting' | 'working' | 'done' | 'skipped'

export interface NodeState {
  status: NodeStatus
  findings: number
}

// Fold the event stream into per-agent state for the graph.
export function agentStates(events: AgentEvent[], finished: boolean): Record<AgentId, NodeState> {
  const ids: AgentId[] = ['orchestrator', 'database', 'api', 'pipeline', 'rca', 'resolution']
  const state = Object.fromEntries(ids.map((id) => [id, { status: 'waiting', findings: 0 }])) as Record<AgentId, NodeState>
  state.orchestrator.status = events.length ? 'working' : 'waiting'
  for (const e of events) {
    if (e.kind === 'status') state[e.agent].status = e.text === 'done' ? 'done' : 'working'
    if (e.finding_id) state[e.agent].findings += 1
  }
  if (finished) {
    state.orchestrator.status = 'done'
    for (const id of ids) if (state[id].status === 'waiting') state[id].status = 'skipped'
  }
  return state
}
