import type { HeldRow } from '../../../lib/pipelineTypes'

// Rows held back by "Load clean rows only" or "Fix and load", with the reason for each.
export function HeldRows({ rows }: { rows: HeldRow[] }) {
  if (!rows.length) return null
  const cols = Object.keys(rows[0].row).filter((c) => c !== '_row')
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <p className="m-0 p-3 text-sm font-semibold text-text">Held back for review ({rows.length})</p>
      <table className="w-full text-xs">
        <thead className="text-left text-muted"><tr>
          <th className="p-2">Row</th>{cols.map((c) => <th key={c} className="p-2 font-mono">{c}</th>)}<th className="p-2">Why</th></tr></thead>
        <tbody>
          {rows.slice(0, 100).map((r) => (
            <tr key={r.row_no} className="border-t border-line">
              <td className="p-2">{r.row_no}</td>
              {cols.map((c) => <td key={c} className="p-2 font-mono">{String(r.row[c] ?? '')}</td>)}
              <td className="p-2 text-warn">{r.reasons.join('; ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
