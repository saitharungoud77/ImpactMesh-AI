import type { AgentId } from './types'

export interface AgentMeta {
  tag: string
  name: string
  short: string
  blurb: string
  color: string
  tint: string
}

// One place for agent names and colours, used by the mesh, graph, feed and report.
export const AGENTS: Record<AgentId, AgentMeta> = {
  orchestrator: { short: 'Orchestrator', tag: 'AI', name: 'Orchestrator', blurb: 'LangGraph plan and hand-offs.', color: 'var(--code)', tint: 'rgba(201,218,255,.16)' },
  database: { short: 'Database', tag: 'DB', name: 'Database Intelligence', blurb: 'Duplicates, NULLs, wrong data types, missing keys and schema issues.', color: 'var(--accent)', tint: 'rgba(79,139,255,.22)' },
  api: { short: 'API Health', tag: 'API', name: 'API Health', blurb: 'Failed requests, odd response shapes, missing fields, auth errors and latency.', color: 'var(--sky)', tint: 'rgba(56,189,248,.2)' },
  pipeline: { short: 'Pipeline', tag: 'ETL', name: 'Pipeline Monitoring', blurb: 'Failed jobs, missing files, schema changes, late data and transform errors.', color: 'var(--violet)', tint: 'rgba(167,139,250,.22)' },
  rca: { short: 'Root Cause', tag: 'RCA', name: 'Root Cause Analysis', blurb: 'Correlates DB, API and pipeline findings with your docs through RAG.', color: 'var(--warn)', tint: 'rgba(251,146,60,.2)' },
  resolution: { short: 'Resolution', tag: 'FIX', name: 'Resolution', blurb: 'Writes SQL fixes, schema changes and pipeline patches. Executes only after human approval.', color: 'var(--ok)', tint: 'rgba(52,211,153,.18)' },
}

export const DETECTION_AGENTS = ['database', 'api', 'pipeline'] as const
