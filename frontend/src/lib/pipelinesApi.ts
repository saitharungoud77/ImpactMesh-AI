// Client for /api/custom-pipelines: make pipelines, check files, approve loads.
import { json, request, upload } from './api'
import type { CustomPipeline, CustomPipelineInput, LoadAction, PipelineUpload, TableInfo, UploadSummary } from './pipelineTypes'

const BASE = '/api/custom-pipelines'

export const pipelinesApi = {
  list: () => request<CustomPipeline[]>(BASE),
  tables: (sourceId: number) => request<TableInfo[]>(`${BASE}/tables?source_id=${sourceId}`),
  create: (body: CustomPipelineInput) => request<{ id: number }>(BASE, json('POST', body)),
  remove: (id: number) => request(`${BASE}/${id}`, json('DELETE')),
  check: (id: number, file: File) => request<PipelineUpload>(`${BASE}/${id}/check`, upload(file)),
  uploads: (id: number) => request<UploadSummary[]>(`${BASE}/${id}/uploads`),
  upload: (uploadId: number) => request<PipelineUpload>(`${BASE}/uploads/${uploadId}`),
  // The backend records the signed-in user as the approver.
  decide: (uploadId: number, action: LoadAction, confirm: boolean) =>
    request<PipelineUpload>(`${BASE}/uploads/${uploadId}/decide`, json('POST', { action, confirm })),
}
