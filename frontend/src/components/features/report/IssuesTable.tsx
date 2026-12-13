import { useState } from 'react'
import { AGENTS } from '../../../lib/agents'
import type { Finding } from '../../../lib/types'
import { AgentBadge } from '../../shared/AgentBadge'
import { CodeBlock } from '../../shared/CodeBlock'
import { GlassCard } from '../../shared/GlassCard'
import { SeverityBadge } from '../../shared/SeverityBadge'

const FILTERS = ['all', 'database', 'api', 'pipeline'] as const

export function IssuesTable({ findings, linked }: { findings: Finding[]; linked: string[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const [selected, setSelected] = useState(findings[0]?.id)
  const rows = findings.filter((f) => filter === 'all' || f.agent === filter)
  const current = findings.find((f) => f.id === selected)

  return (
    <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <GlassCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Detected issues</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by agent">
            {FILTERS.map((f) => (
              <button key={f} type="button" className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : AGENTS[f].name}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-faint">
              <tr><th className="py-2 font-medium">Source</th><th className="font-medium">Issue</th><th className="font-medium">Severity</th><th className="text-right font-medium">Affected</th></tr>
            </thead>
            <tbody>
              {rows.map((f) => (
                <tr key={f.id} onClick={() => setSelected(f.id)} aria-selected={f.id === selected}
                  className={`cursor-pointer border-t border-line hover:bg-tint ${f.id === selected ? 'bg-tint' : ''}`}>
                  <td className="py-3">
                    <button type="button" className="flex items-center gap-2 bg-transparent p-0 text-left font-medium text-text" onClick={() => setSelected(f.id)}>
                      <AgentBadge agent={f.agent} />{f.source}
                    </button>
                  </td>
                  <td className="text-text2">{f.issue}{linked.includes(f.id) && <span className="ml-2 text-xs text-warn">root-cause chain</span>}</td>
                  <td><SeverityBadge severity={f.severity} /></td>
                  <td className="text-right font-mono">{f.affected}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
      {current && (
        <GlassCard>
          <p className="eyebrow">Evidence · {AGENTS[current.agent].name}</p>
          <h3 className="mt-2 text-lg font-semibold">{current.source}: {current.issue}</h3>
          <div className="mt-4">
            <CodeBlock label="Sample records" code={JSON.stringify(current.sample, null, 2) || '[]'} />
          </div>
        </GlassCard>
      )}
    </div>
  )
}
