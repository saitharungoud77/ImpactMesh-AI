import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiReplay } from '../components/features/fix/ApiReplay'
import { FixDetail } from '../components/features/fix/FixDetail'
import { FixList } from '../components/features/fix/FixList'
import { PipelineRuns } from '../components/features/fix/PipelineRuns'
import { ValidationPanel } from '../components/features/fix/ValidationPanel'
import { Notice } from '../components/shared/Notice'
import { PageHeader } from '../components/shared/PageHeader'
import { useAsync } from '../hooks/useAsync'
import { useInvestigationId } from '../hooks/useInvestigation'
import { api } from '../lib/api'

export default function FixPage() {
  const { id, loading } = useInvestigationId()
  const inv = useAsync(() => (id ? api.investigation(id) : Promise.resolve(null)), [id])
  const runs = useAsync(api.pipelineRuns)
  const [selected, setSelected] = useState<string>()

  if (loading) return <Notice>Loading…</Notice>
  if (!id) return <Notice>Nothing to fix yet. <Link to="/command">Run an investigation first.</Link></Notice>
  if (!inv.data) return <Notice>Loading fixes…</Notice>

  const fixes = inv.data.fixes
  const scope = inv.data.report?.scope ?? ['database', 'api', 'pipeline']
  const source = inv.data.report?.source
  const steps = [
    scope.includes('database') && `the ${source && !source.builtin ? `${source.name} database` : 'database'} is re-checked`,
    scope.includes('pipeline') && 'the failed pipeline is re-run',
    scope.includes('api') && 'failed API calls are replayed',
  ].filter(Boolean).join(', ')
  const job = inv.data.report?.jobs?.[0] ?? inv.data.report?.findings.find((f) => f.agent === 'pipeline')?.source ?? 'etl_daily_orders'
  const current = fixes.find((f) => f.id === selected) ?? fixes.find((f) => f.status === 'proposed') ?? fixes[0]
  const refresh = () => { void inv.reload(); void runs.reload() }
  return (
    <>
      <PageHeader eyebrow={`Resolution agent · ${id}`} title="Fix & Validate"
        description={`Review each problem and its solution, approve, then re-scan to measure the result. Nothing runs until you approve. ${source && !source.builtin
          ? `${source.name} is read-only: its SQL fixes are suggestions for you to run; pipeline re-runs and API replays can be approved. Re-scan to see the result: ${steps}.`
          : `After approval the fix runs and the agents re-scan to prove it worked: ${steps}.`}`} />
      <div className="flex flex-col gap-6">
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <FixList fixes={fixes} selected={current?.id} onSelect={setSelected} />
          {current ? <FixDetail invId={id} fix={current} findings={inv.data.report?.findings ?? []} onChange={refresh} /> : <Notice>No fixes proposed.</Notice>}
        </div>
        {(scope.includes('pipeline') || scope.includes('api')) && (
          <div className="grid gap-6 lg:grid-cols-2">
            {scope.includes('pipeline') && <PipelineRuns job={job} runs={(runs.data ?? []).filter((r) => r.job === job)} />}
            {scope.includes('api') && <ApiReplay fix={fixes.find((f) => f.kind === 'api_replay')} />}
          </div>
        )}
        <ValidationPanel invId={id} validation={inv.data.validation} saved={inv.data.saved_to_kb} onChange={refresh}
          checks={steps} />
      </div>
    </>
  )
}
