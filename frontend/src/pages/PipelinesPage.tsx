import { useCallback, useEffect, useState } from 'react'
import { FileCheck } from '../components/features/pipelines/FileCheck'
import { HeldRows } from '../components/features/pipelines/HeldRows'
import { LoadDecision } from '../components/features/pipelines/LoadDecision'
import { PipelineForm } from '../components/features/pipelines/PipelineForm'
import { PipelineList } from '../components/features/pipelines/PipelineList'
import { QualityReport } from '../components/features/pipelines/QualityReport'
import { UploadHistory } from '../components/features/pipelines/UploadHistory'
import { GlassCard } from '../components/shared/GlassCard'
import { Notice } from '../components/shared/Notice'
import { PageHeader } from '../components/shared/PageHeader'
import type { CustomPipeline, PipelineUpload, UploadSummary } from '../lib/pipelineTypes'
import { pipelinesApi } from '../lib/pipelinesApi'

// Pipelines made without code: check each file's columns and data quality first, load only after approval.
export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<CustomPipeline[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [uploads, setUploads] = useState<UploadSummary[]>([])
  const [current, setCurrent] = useState<PipelineUpload | null>(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const pipeline = pipelines.find((p) => p.id === selected)

  const loadPipelines = useCallback(async () => {
    try {
      const list = await pipelinesApi.list()
      setPipelines(list)
      setSelected((s) => s ?? list[0]?.id ?? null)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])
  const loadUploads = useCallback(async (id: number) => setUploads(await pipelinesApi.uploads(id)), [])

  useEffect(() => {
    const first = window.setTimeout(() => void loadPipelines(), 0)
    return () => window.clearTimeout(first)
  }, [loadPipelines])
  useEffect(() => {
    if (selected === null) return
    const first = window.setTimeout(() => void loadUploads(selected).catch(() => undefined), 0)
    return () => window.clearTimeout(first)
  }, [selected, loadUploads])

  const open = async (uploadId: number) => setCurrent(await pipelinesApi.upload(uploadId))
  const choose = (id: number) => { setSelected(id); setCurrent(null) }
  const refresh = async (u: PipelineUpload) => {
    setCurrent(await pipelinesApi.upload(u.id))
    if (selected !== null) await loadUploads(selected)
    await loadPipelines()
  }

  return (
    <>
      <PageHeader eyebrow="Data quality" title="Load data safely"
        description="Make a pipeline without code. Every file is checked first (columns, duplicates, empty values, formats, unknown references) and nothing is written until a person approves."
        actions={<button type="button" className="btn" onClick={() => setCreating(true)}>New pipeline</button>} />
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-col gap-6">
        {creating && <PipelineForm onCancel={() => setCreating(false)}
          onCreated={(id) => { setCreating(false); setSelected(id); void loadPipelines() }} />}
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <GlassCard>
            <h2 className="mb-3 text-lg font-semibold">Your pipelines</h2>
            <PipelineList pipelines={pipelines} selected={selected} onSelect={choose}
              onDelete={(id) => void pipelinesApi.remove(id).then(() => { setSelected(null); setCurrent(null); return loadPipelines() })} />
          </GlassCard>
          {pipeline ? (
            <div className="flex flex-col gap-6">
              <GlassCard>
                <h2 className="mb-3 text-lg font-semibold">1 · Check a file for {pipeline.name}</h2>
                <FileCheck pipeline={pipeline} onChecked={(u) => void refresh(u)} />
              </GlassCard>
              {current && (
                <GlassCard>
                  <h2 className="mb-3 text-lg font-semibold">2 · Quality report · {current.filename}</h2>
                  <QualityReport report={current.report} />
                  <div className="mt-4"><LoadDecision key={current.id} upload={current} onDone={(u) => void refresh(u)} /></div>
                  {current.held && <div className="mt-4"><HeldRows rows={current.held} /></div>}
                </GlassCard>
              )}
              <GlassCard>
                <h2 className="mb-3 text-lg font-semibold">Files checked</h2>
                <UploadHistory uploads={uploads} onOpen={(id) => void open(id)} />
                {!uploads.length && <p className="m-0 text-sm text-muted">No files checked yet.</p>}
              </GlassCard>
            </div>
          ) : (
            !creating && <Notice>Create a pipeline to start.</Notice>
          )}
        </div>
      </div>
    </>
  )
}
