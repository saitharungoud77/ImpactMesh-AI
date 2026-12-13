// Shapes returned by the FastAPI backend (backend/app/api/routes). Investigation shapes live here;
// sources and connected systems are re-exported from their own files.
import type { SourceRef } from './sourceTypes'

export * from './sourceTypes'
export * from './systemTypes'

export type AgentId = 'orchestrator' | 'database' | 'api' | 'pipeline' | 'rca' | 'resolution'
export type Severity = 'High' | 'Medium' | 'Low'

export interface Finding {
  id: string
  agent: 'database' | 'api' | 'pipeline'
  source: string
  column: string | null
  category: string
  issue: string
  severity: Severity
  affected: number
  sample: Record<string, unknown>[]
  meta: Record<string, unknown>
}

export interface ChainStep {
  layer: 'origin' | 'pipeline' | 'database' | 'api'
  title: string
  detail: string
  finding_id: string
}

export interface RagDoc {
  source: string
  section: string
  kind: string
  text: string
  score: number
}

export interface RootCause {
  chain: ChainStep[]
  confidence: number
  narrative: string
  model: { provider: string; model: string } | null
  documents: RagDoc[]
  linked_findings: string[]
}

export interface Summary {
  health_score: number
  issues: number
  duplicates: number
  nulls: number
  data_types: number
  invalid_formats: number
  orphans: number
  api_failures: number
  failed_runs: number
  by_severity: Record<Severity, number>
}

export type FixKind = 'sql' | 'pipeline' | 'api_replay' | 'advice'
export type FixStatus = 'proposed' | 'applied' | 'failed' | 'rejected'

export interface Fix {
  id: string
  seq: number
  kind: FixKind
  title: string
  finding_ids: string[]
  code: string
  rollback: string | null
  rationale: string
  impact: string | null
  params: Record<string, unknown>
  status: FixStatus
  approved_by: string | null
  approved_at: string | null
  result: Record<string, unknown> | null
}

export interface ValidationRow {
  id: string
  check: string
  before: number
  after: number
  result: string
}

export interface Validation {
  rows: ValidationRow[]
  health_before: number
  health_after: number
  open_fixes?: number    // fixes still proposed or failed at re-scan
  open_penalty?: number  // points those open fixes took off health_after
  pipeline_status: string
}

export interface Investigation {
  id: string
  prompt: string
  status: 'running' | 'completed' | 'failed'
  error?: string | null  // last error event, when the investigation failed
  created_at: string
  finished_at: string | null
  saved_to_kb: boolean
  report: {
    summary: Summary
    findings: Finding[]
    root_cause: RootCause | null
    scope: string[]
    jobs?: string[]  // the source's pipelines (empty when none is linked)
    stats: Record<string, Record<string, number>>
    source?: SourceRef
  } | null
  validation: Validation | null
  fixes: Fix[]
}

export interface InvestigationListItem {
  id: string
  prompt: string
  status: Investigation['status']
  created_at: string
  saved_to_kb: boolean
  summary: Summary | null
  fixes_applied: number
}

export interface AgentEvent {
  seq: number
  ts: number
  agent: AgentId
  kind: 'log' | 'status' | 'done' | 'error'
  text: string
  severity?: Severity
  finding_id?: string
}
