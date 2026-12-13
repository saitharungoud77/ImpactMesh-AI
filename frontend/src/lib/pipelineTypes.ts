// Shapes returned by /api/custom-pipelines (Pipelines page).

export interface TableInfo {
  table: string
  columns: { name: string; type: string; nullable: boolean }[]
}

export interface CustomPipelineInput {
  name: string
  source_id: number
  target_table: string
  key_column: string
  columns: string[]
  required: string[]
  watch_inbox: boolean
}

export interface CustomPipeline extends CustomPipelineInput {
  id: number
  source_name: string
  inbox: string
  last_upload: { id: number; filename: string; status: string; created_at: string } | null
}

export interface ColumnMatch {
  expected: string[]
  found: string[]
  auto: Record<string, string>
  missing: string[]
  new: string[]
  suggestions: Record<string, string>
  ok: boolean
}

export interface QualityIssue {
  kind: 'duplicate' | 'existing' | 'empty' | 'format' | 'unknown_ref'
  label: string
  count: number
  rows: number[]
  sample: string[]
}

export interface QualityReport {
  columns: ColumnMatch
  mapping: Record<string, string>
  rows: number
  updates: number
  inserts: number
  bad_rows: number
  clean_rows: number
  issues: QualityIssue[]
  reasons: Record<string, string[]>
}

export interface HeldRow {
  row_no: number
  reasons: string[]
  row: Record<string, string | number | null>
}

export type LoadAction = 'load_all' | 'load_clean' | 'fix_and_load' | 'reject'

export interface PipelineUpload {
  id: number
  pipeline_id: number
  filename: string
  report: QualityReport
  status: 'waiting' | 'loaded' | 'rejected'
  decision: LoadAction | null
  approved_by: string | null
  result: Record<string, number | string> | null
  created_at: string
  decided_at: string | null
  held?: HeldRow[]
}

export interface UploadSummary {
  id: number
  filename: string
  status: string
  decision: string | null
  approved_by: string | null
  rows: number
  bad_rows: number
  created_at: string
}
