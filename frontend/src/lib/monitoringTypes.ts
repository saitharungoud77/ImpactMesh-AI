// Shapes returned by /api/monitoring, /api/pipelines/jobs and /api/demo/carsales.

export interface Alert {
  id: number
  created_at: string
  level: 'info' | 'warning' | 'critical'
  title: string
  message: string
  investigation_id: string | null
  read: boolean
}

export interface AlertFeed {
  alerts: Alert[]
  unread: number
}

export interface HealthPoint {
  investigation_id: string
  health: number
  issues: number
  created_at: string
}

export interface Schedule {
  id: number
  source_id: number
  source_name: string
  agents: string[]
  every_minutes: number
  drop_threshold: number
  enabled: boolean
  last_run_at: string | null
  history: HealthPoint[]
}

export interface ScheduleInput {
  source_id: number
  agents: string[]
  every_minutes: number
  drop_threshold: number
}

export interface DriftEvent {
  id: number
  detected_at: string
  kind: 'file' | 'table'
  scope: string
  object: string
  missing: string[]
  added: string[]
  changed: string[]
  suggestion: Record<string, string>
  status: string
}

export interface PipelineJob {
  job: string
  system: string
  file: string
  target: string
  guard: boolean
  baseline: string[]
  last_run: { id: number; status: string; finished_at: string | null } | null
}

export interface ScenarioResult {
  first_run?: string
  second_run?: string
  run?: string
  error?: string | null
  guard?: boolean
  requests: number
  statuses: Record<string, number>
  note?: string
}
