import { useState } from 'react'
import { can } from '../../../lib/auth'
import type { LoadAction, PipelineUpload } from '../../../lib/pipelineTypes'
import { pipelinesApi } from '../../../lib/pipelinesApi'
import { useAuth } from '../../../hooks/useAuth'

const OPTIONS: [LoadAction, string, string][] = [
  ['load_clean', 'Load clean rows only', 'Rows with any issue are held back in a review list; the rest load.'],
  ['fix_and_load', 'Fix and load', 'Keep one copy of each duplicate and clean number and date formats, then load the clean rows.'],
  ['load_all', 'Load all', 'Load every row as it is. If the database refuses any row, nothing is written.'],
  ['reject', 'Reject file', 'Load nothing. Ask the sender for a corrected file.'],
]

// The person decides; nothing is written before this. The choice, the signed-in user and the time are recorded.
export function LoadDecision({ upload, onDone }: { upload: PipelineUpload; onDone: (u: PipelineUpload) => void }) {
  const [action, setAction] = useState<LoadAction>(upload.report.bad_rows ? 'load_clean' : 'load_all')
  const { user } = useAuth()
  const [reviewed, setReviewed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (upload.status !== 'waiting') {
    const r = upload.result ?? {}
    return (
      <div className="rounded-2xl border border-line p-4 text-sm">
        <p className="m-0 font-semibold text-text">
          {upload.status === 'rejected' ? 'Rejected' : `Loaded (${upload.decision?.replace(/_/g, ' ')})`} by {upload.approved_by}
          {upload.decided_at && ` · ${new Date(upload.decided_at).toLocaleString()}`}
        </p>
        {upload.status === 'loaded' && (
          <p className="m-0 mt-1 text-muted">{r.loaded} rows loaded · {r.held_back} held back for review
            {r.skipped_duplicates ? ` · ${r.skipped_duplicates} duplicate copies skipped` : ''} · run #{r.run_id}</p>
        )}
      </div>
    )
  }

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      onDone(await pipelinesApi.decide(upload.id, action, reviewed))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <fieldset className="m-0 flex flex-col gap-3 rounded-2xl border border-line p-4">
      <legend className="px-1 font-semibold text-text">Decide what to load</legend>
      {OPTIONS.map(([id, label, help]) => (
        <label key={id} className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="radio" name="action" className="mt-1" checked={action === id} onChange={() => setAction(id)} />
          <span><b className="text-text">{label}</b><br /><span className="text-muted">{help}</span></span>
        </label>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">Recorded as <b className="text-text">{user?.username}</b></span>
        <label className="flex items-center gap-2 text-sm text-text">
          <input type="checkbox" checked={reviewed} onChange={() => setReviewed(!reviewed)} /> I reviewed this data
        </label>
        <button type="button" className="btn" onClick={() => void submit()}
          disabled={busy || !can(user, 'reviewer') || (!reviewed && action !== 'reject')}>
          {busy ? 'Working…' : action === 'reject' ? 'Reject file' : 'Approve and load'}
        </button>
      </div>
      {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
    </fieldset>
  )
}
