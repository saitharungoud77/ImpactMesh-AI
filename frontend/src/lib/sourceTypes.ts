// Data sources (Connect page) and the public view of one that leaves the backend.

export interface SourceRef {
  id: number
  name: string
  schema: string
  builtin: boolean
}

export interface DataSource extends SourceRef {
  linked?: boolean  // more than the Database agent has something to check
  agents?: string[]  // detection agents with something to check: database, plus api / pipeline when linked
  host: string | null
  port: number | null
  dbname: string | null
  username: string | null
  active: boolean
}

export interface SourceInput {
  name: string
  host: string
  port: number
  dbname: string
  username: string
  password: string
  schema: string
}

export interface SourceTest {
  ok: boolean
  error?: string
  tables?: { table: string; approx_rows: number }[]
  id?: number
}

export interface TablePreview {
  source: SourceRef
  table: string
  columns: { name: string; type: string; nullable: boolean }[]
  rows: Record<string, unknown>[]
  total: number
}
