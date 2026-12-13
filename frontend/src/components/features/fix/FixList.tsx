import type { Fix } from '../../../lib/types'
import { StatusPill } from '../../shared/StatusPill'

const KIND = { sql: 'SQL', pipeline: 'Pipeline', api_replay: 'API replay', advice: 'Advice' }

export function FixList({ fixes, selected, onSelect }: { fixes: Fix[]; selected?: string; onSelect: (id: string) => void }) {
  return (
    <ol className="flex list-none flex-col gap-2 p-0" aria-label="Proposed fixes">
      {fixes.map((f, i) => (
        <li key={f.id}>
          <button type="button" onClick={() => onSelect(f.id)} aria-current={f.id === selected}
            className={`glass flex w-full items-start gap-3 p-4 text-left ${f.id === selected ? 'ring-2 ring-[#6F7BFF]' : ''}`}>
            <span className="font-mono text-xs text-eyebrow">{String(i + 1).padStart(2, '0')}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-text">{f.title}</span>
              <span className="mt-1 block text-xs text-muted">{KIND[f.kind]} · {f.impact ?? ''}</span>
            </span>
            <StatusPill status={f.status} />
          </button>
        </li>
      ))}
    </ol>
  )
}
