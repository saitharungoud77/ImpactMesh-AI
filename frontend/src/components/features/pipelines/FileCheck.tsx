import { useState, type FormEvent } from 'react'
import type { CustomPipeline, PipelineUpload } from '../../../lib/pipelineTypes'
import { pipelinesApi } from '../../../lib/pipelinesApi'

// Upload a file to check it. Nothing is loaded: the result is a quality report waiting for a decision.
export function FileCheck({ pipeline, onChecked }: { pipeline: CustomPipeline; onChecked: (u: PipelineUpload) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const file = new FormData(e.currentTarget).get('file') as File | null
    if (!file || !file.name) return
    setBusy(true)
    setError(null)
    try {
      onChecked(await pipelinesApi.check(pipeline.id, file))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <p className="m-0 text-sm text-muted">
        Expected columns: <span className="font-mono text-code">{pipeline.columns.join(', ')}</span>
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="check-file">File to check</label>
        <input id="check-file" name="file" type="file" accept=".csv,.xlsx,.xls" className="field max-w-md py-2" required />
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Checking…' : 'Check file'}</button>
      </div>
      {pipeline.watch_inbox && (
        <p className="m-0 text-xs text-faint">Or drop files into <span className="font-mono">{pipeline.inbox}</span>: they are checked automatically and an alert appears.</p>
      )}
      {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
    </form>
  )
}
