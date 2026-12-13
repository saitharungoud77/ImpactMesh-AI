import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { InvestigationListItem } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'

export function InvestigationList({ items }: { items: InvestigationListItem[] }) {
  const [query, setQuery] = useState('')
  const shown = items.filter((i) => `${i.id} ${i.prompt}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <GlassCard>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Search investigations
        <input className="field" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="INV-1003, payments, duplicates…" />
      </label>
      <ul className="mt-4 flex list-none flex-col gap-2 p-0">
        {shown.map((i) => (
          <li key={i.id} className="rounded-2xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to={`/report/${i.id}`} className="font-mono text-sm">{i.id}</Link>
              <div className="flex gap-2">
                {i.saved_to_kb && <StatusPill status="info" label="in knowledge base" />}
                <StatusPill status={i.status} />
              </div>
            </div>
            <p className="mb-0 mt-2 line-clamp-2 text-sm text-text2">{i.prompt}</p>
            <p className="mb-0 mt-1 text-xs text-faint">
              {new Date(i.created_at).toLocaleString()} · {i.summary?.issues ?? 0} issues · {i.fixes_applied} fixes applied
              {i.summary ? ` · health ${i.summary.health_score}` : ''}
            </p>
          </li>
        ))}
        {!shown.length && <li className="text-sm text-muted">No investigations match.</li>}
      </ul>
    </GlassCard>
  )
}
