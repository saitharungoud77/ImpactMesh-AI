import type { UploadSummary } from '../../../lib/pipelineTypes'
import { StatusPill } from '../../shared/StatusPill'

// Files checked for this pipeline, newest first; open one to see its report and decision.
export function UploadHistory({ uploads, onOpen }: { uploads: UploadSummary[]; onOpen: (id: number) => void }) {
  if (!uploads.length) return null
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-muted"><tr>
          <th className="p-2">File</th><th className="p-2">Rows</th><th className="p-2">With issues</th>
          <th className="p-2">Status</th><th className="p-2">By</th><th className="p-2" /></tr></thead>
        <tbody>
          {uploads.map((u) => (
            <tr key={u.id} className="border-t border-line">
              <td className="p-2 text-text">{u.filename}<br /><span className="text-xs text-faint">{new Date(u.created_at).toLocaleString()}</span></td>
              <td className="p-2">{u.rows}</td>
              <td className="p-2">{u.bad_rows}</td>
              <td className="p-2"><StatusPill status={u.status === 'waiting' ? 'proposed' : u.status === 'loaded' ? 'success' : 'rejected'} label={u.status} /></td>
              <td className="p-2 text-muted">{u.approved_by ?? '—'}</td>
              <td className="p-2"><button type="button" className="chip" onClick={() => onOpen(u.id)}>Open</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
