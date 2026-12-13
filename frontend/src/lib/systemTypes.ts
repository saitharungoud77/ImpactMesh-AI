// Connected systems: services, ETL runs, knowledge, the Connect overview and LLM settings.
import type { SourceRef } from './sourceTypes'

export interface Service {
  name: string
  base_url: string
  healthy: boolean
  chaos: { latency_ms?: number; require_auth?: boolean; drop_field?: string }
}

export interface EtlStep {
  step: string
  status: 'ok' | 'failed'
  detail: string
}

export interface EtlRun {
  id: number
  job: string
  status: 'running' | 'success' | 'failed' | 'blocked'
  rows_in: number
  rows_loaded: number
  error: string | null
  steps: EtlStep[]
  started_at: string
}

export interface KnowledgeSource {
  source: string
  kind: string
  chunks: number
}

export interface Connections {
  postgres: {
    ok: boolean; dsn: string; schema?: string; error?: string; source?: SourceRef
    tables?: { table: string; approx_rows: number }[]
  }
  services: Service[]
  pipeline: { job: string; last_run: EtlRun | null }
  knowledge: KnowledgeSource[]
}

export interface LlmSettings {
  provider: 'ollama' | 'openai'
  model: string
  has_openai_key: boolean
}
