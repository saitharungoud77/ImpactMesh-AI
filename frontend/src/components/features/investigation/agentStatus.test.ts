import { describe, expect, it } from 'vitest'
import type { AgentEvent } from '../../../lib/types'
import { agentStates } from './agentStatus'

const ev = (agent: AgentEvent['agent'], kind: AgentEvent['kind'], text: string, finding_id?: string): AgentEvent =>
  ({ seq: 0, ts: 0, agent, kind, text, finding_id })

describe('agentStates (the live investigation graph)', () => {
  it('shows every agent waiting before anything happens', () => {
    const s = agentStates([], false)
    expect(s.orchestrator.status).toBe('waiting')
    expect(s.database.status).toBe('waiting')
  })

  it('marks agents working, then done, and counts their findings', () => {
    const s = agentStates([
      ev('database', 'status', 'working'),
      ev('database', 'log', 'found NULL prices', 'db:1'),
      ev('database', 'log', 'found duplicates', 'db:2'),
      ev('database', 'status', 'done'),
      ev('api', 'status', 'working'),
    ], false)
    expect(s.database).toEqual({ status: 'done', findings: 2 })
    expect(s.api.status).toBe('working')
    expect(s.orchestrator.status).toBe('working')
  })

  it('marks agents that never ran as skipped when the investigation ends', () => {
    const s = agentStates([ev('database', 'status', 'done')], true)
    expect(s.orchestrator.status).toBe('done')
    expect(s.pipeline.status).toBe('skipped')
  })
})
