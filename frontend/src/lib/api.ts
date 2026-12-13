// Thin typed client for the backend. All paths are relative: the Vite dev server proxies /api to the backend.
import type {
  Connections, DataSource, EtlRun, Fix, Investigation, InvestigationListItem, KnowledgeSource, LlmSettings,
  SourceInput, SourceTest, TablePreview, Validation,
} from './types'
import { getToken, signedOut } from './auth'
import type { AlertFeed, DriftEvent, PipelineJob, Schedule, ScheduleInput, ScenarioResult } from './monitoringTypes'

// Every call carries the sign-in token; a 401 means the session ended, so the app returns to sign-in.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken()
  const headers = new Headers(init?.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const res = await fetch(path, { ...init, headers })
  if (res.status === 401 && !path.endsWith('/auth/login')) signedOut()
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(typeof body.detail === 'string' ? body.detail : `${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export const json = (method: string, body?: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: body === undefined ? undefined : JSON.stringify(body),
})

export const upload = (file: File): RequestInit => {
  const form = new FormData()
  form.append('file', file)
  return { method: 'POST', body: form }
}

export const api = {
  connections: () => request<Connections>('/api/connections'),
  resetDemo: () => request<{ etl_run: string; requests: number; statuses: Record<string, number> }>('/api/demo/reset', json('POST')),
  setChaos: (name: string, chaos: object) => request(`/api/services/${name}/chaos`, json('PUT', chaos)),
  registerService: (name: string, base_url: string) => request('/api/services', json('POST', { name, base_url })),
  uploadTable: (file: File) => request<{ table: string; rows: number; schema: string }>('/api/uploads', upload(file)),
  sources: () => request<DataSource[]>('/api/sources'),
  testSource: (body: SourceInput) => request<SourceTest>('/api/sources/test', json('POST', body)),
  addSource: (body: SourceInput) => request<SourceTest>('/api/sources', json('POST', body)),
  activateSource: (id: number) => request(`/api/sources/${id}/activate`, json('POST')),
  deleteSource: (id: number) => request(`/api/sources/${id}`, json('DELETE')),
  browseTable: (table: string) => request<TablePreview>(`/api/sources/active/tables/${encodeURIComponent(table)}`),
  uploadDoc: (file: File) => request<{ chunks: number }>('/api/knowledge', upload(file)),

  startInvestigation: (prompt: string, scope: string[]) =>
    request<{ id: string }>('/api/investigations', json('POST', { prompt, scope })),
  investigations: () => request<InvestigationListItem[]>('/api/investigations'),
  investigation: (id: string) => request<Investigation>(`/api/investigations/${id}`),
  approveFix: (inv: string, fix: string) =>
    request<Fix>(`/api/investigations/${inv}/fixes/${fix}/approve`, json('POST', { confirm: true })),
  // Suggestion-only SQL the reviewer ran on the source themselves.
  markFixDone: (inv: string, fix: string) => request<Fix>(`/api/investigations/${inv}/fixes/${fix}/done`, json('POST')),
  rejectFix: (inv: string, fix: string) => request<Fix>(`/api/investigations/${inv}/fixes/${fix}/reject`, json('POST')),
  validate: (inv: string) => request<Validation>(`/api/investigations/${inv}/validate`, json('POST')),
  saveToKnowledge: (inv: string) => request<{ chunks: number }>(`/api/investigations/${inv}/knowledge`, json('POST')),

  pipelineRuns: () => request<EtlRun[]>('/api/pipelines/runs'),
  knowledge: () => request<KnowledgeSource[]>('/api/knowledge'),

  // Monitoring: scheduled checks, alerts, schema drift, drift guard, car-sales scenario
  schedules: () => request<Schedule[]>('/api/monitoring/schedules'),
  addSchedule: (body: ScheduleInput) => request<{ id: number }>('/api/monitoring/schedules', json('POST', body)),
  toggleSchedule: (id: number, enabled: boolean) => request(`/api/monitoring/schedules/${id}`, json('PATCH', { enabled })),
  deleteSchedule: (id: number) => request(`/api/monitoring/schedules/${id}`, json('DELETE')),
  runSchedule: (id: number) => request(`/api/monitoring/schedules/${id}/run`, json('POST')),
  alerts: () => request<AlertFeed>('/api/monitoring/alerts'),
  readAlerts: () => request('/api/monitoring/alerts/read', json('POST')),
  driftEvents: () => request<DriftEvent[]>('/api/monitoring/drift'),
  resolveDrift: (id: number, action: 'map' | 'accept' | 'dismiss') => request(`/api/monitoring/drift/${id}/${action}`, json('POST')),
  pipelineJobs: () => request<PipelineJob[]>('/api/pipelines/jobs'),
  setGuard: (job: string, enabled: boolean) => request(`/api/pipelines/${job}/guard`, json('POST', { enabled })),
  resetCarsales: () => request<ScenarioResult>('/api/demo/carsales/reset', json('POST')),
  carsalesVendorChange: () => request<ScenarioResult>('/api/demo/carsales/vendor-change', json('POST')),

  // context: the page the chat is on and the investigation shown there, so answers are about what is on screen.
  assistantChat: (messages: ChatMessage[], context: { page?: string; investigation_id?: string } = {}) =>
    request<{ reply: string; model: string; ok: boolean }>('/api/assistant/chat', json('POST', { messages, ...context })),

  settings: () => request<LlmSettings>('/api/settings'),
  saveSettings: (body: { provider: string; model?: string; openai_api_key?: string }) =>
    request<LlmSettings>('/api/settings', json('PUT', body)),
}

export type ChatMessage = { role: 'user' | 'assistant'; content: string }

// EventSource cannot send headers, so the live stream passes the token in the URL.
export const eventsUrl = (id: string) => `/api/investigations/${id}/events?token=${encodeURIComponent(getToken() ?? '')}`
