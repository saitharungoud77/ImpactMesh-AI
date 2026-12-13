import { useState } from 'react'
import type { QualityReport as Report } from '../../../lib/pipelineTypes'

const TONE = { duplicate: 'text-warn', existing: 'text-accent', empty: 'text-danger', format: 'text-warn', unknown_ref: 'text-warn' }
const ICON = { duplicate: '⚠', existing: 'ℹ', empty: '✕', format: '⚠', unknown_ref: '⚠' }

// The quality report of a checked file: columns compared with the pipeline, then every data issue with its rows.
export function QualityReport({ report }: { report: Report }) {
  const [open, setOpen] = useState<string | null>(null)
  const c = report.columns
  const tiles = [['Rows in file', report.rows], ['New rows', report.inserts], ['Update existing', report.updates],
    ['Rows with issues', report.bad_rows], ['Clean rows', report.clean_rows]] as const
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {tiles.map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-line p-3">
            <p className="m-0 text-xs text-muted">{label}</p>
            <p className="m-0 mt-1 text-2xl font-semibold text-text">{n}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-line p-4">
        <p className="m-0 font-semibold text-text">{c.ok && !c.new.length ? '✅ Columns match' : '⚠ Columns changed'}</p>
        {c.missing.length > 0 && <p className="m-0 mt-2 text-sm text-danger">Missing: {c.missing.join(', ')}</p>}
        {c.new.length > 0 && <p className="m-0 mt-1 text-sm text-warn">New in the file: {c.new.join(', ')}</p>}
        {Object.entries({ ...c.auto, ...c.suggestions }).map(([from, to]) => (
          <p key={from} className="m-0 mt-1 text-sm text-muted">Will read <b className="text-text">{from}</b> as <b className="text-text">{to}</b>
            {c.suggestions[from] ? ' (looks renamed)' : ' (same name, different spelling)'}</p>
        ))}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {report.issues.map((i) => (
          <li key={i.label} className="rounded-2xl border border-line">
            <button type="button" onClick={() => setOpen(open === i.label ? null : i.label)} aria-expanded={open === i.label}
              className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent p-4 text-left text-text">
              <span><span className={TONE[i.kind]}>{ICON[i.kind]}</span> {i.label}</span>
              <span className="font-semibold">{i.count}</span>
            </button>
            {open === i.label && (
              <div className="border-t border-line p-4 text-sm text-muted">
                <p className="m-0">Rows: {i.rows.join(', ')}{i.count > i.rows.length ? ` … and ${i.count - i.rows.length} more` : ''}</p>
                <p className="m-0 mt-1">Values: <span className="font-mono text-code">{i.sample.slice(0, 10).join(' · ')}</span></p>
              </div>
            )}
          </li>
        ))}
        {!report.issues.length && <li className="text-sm text-ok">✅ No duplicates, empty values, format problems or unknown references.</li>}
      </ul>
    </div>
  )
}
