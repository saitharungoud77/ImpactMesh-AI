import { useState } from 'react'
import { api } from '../../../lib/api'
import { can } from '../../../lib/auth'
import type { Fix } from '../../../lib/types'
import { useAuth } from '../../../hooks/useAuth'

// Approval controls for one fix: nothing runs until the reviewer ticks the box and approves.
// Used on Fix & Validate and on the Report's problem -> solution -> approval list.
export function ApproveBox({ invId, fix, onChange }: { invId: string; fix: Fix; onChange: () => void }) {
  const [reviewed, setReviewed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  const readOnly = Boolean(fix.params.read_only)
  const allowed = can(user, 'reviewer')
  const open = fix.status === 'proposed' && !readOnly && allowed

  const act = async (action: 'approve' | 'reject' | 'done') => {
    setBusy(true)
    setError(null)
    try {
      await (action === 'approve' ? api.approveFix(invId, fix.id)
        : action === 'done' ? api.markFixDone(invId, fix.id) : api.rejectFix(invId, fix.id))
      setReviewed(false)
      onChange()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {open && (
        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4">
          <label className="flex items-center gap-2 text-sm text-text">
            <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} className="h-5 w-5" />
            I reviewed this change
          </label>
          <button type="button" className="btn" disabled={!reviewed || busy} onClick={() => act('approve')}>
            {busy ? 'Running…' : fix.kind === 'advice' ? 'Acknowledge' : 'Approve and run'}
          </button>
          <button type="button" className="btn-ghost" disabled={busy} onClick={() => act('reject')}>Reject</button>
        </div>
      )}
      {!allowed && fix.status === 'proposed' && !readOnly && (
        <p className="m-0 rounded-2xl border border-line p-4 text-sm text-muted">Viewers can review fixes; a reviewer or admin approves them.</p>
      )}
      {readOnly && fix.status === 'proposed' && (
        <div className="flex flex-col gap-3 rounded-2xl border border-line p-4 text-sm text-muted">
          <p className="m-0">
            Read-only data source: ImpactMesh will not change it. Copy this SQL, check it against your tables, and run it
            yourself if you agree. Until then it counts as an open fix in the re-scan score.
          </p>
          {allowed && (
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-text">
                <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} className="h-5 w-5" />
                I ran this SQL on the database
              </label>
              <button type="button" className="btn" disabled={!reviewed || busy} onClick={() => act('done')}>Mark as done</button>
              <button type="button" className="btn-ghost" disabled={busy} onClick={() => act('reject')}>Not needed</button>
            </div>
          )}
        </div>
      )}
      {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
    </>
  )
}
