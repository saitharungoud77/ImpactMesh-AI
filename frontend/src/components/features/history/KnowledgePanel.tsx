import type { KnowledgeSource } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'

export function KnowledgePanel({ sources }: { sources: KnowledgeSource[] }) {
  return (
    <GlassCard>
      <h2 className="text-lg font-semibold">Reusable knowledge</h2>
      <p className="mt-1 text-sm text-muted">Indexed in ChromaDB. Resolved investigations are added here, so the next one starts with what the team learned.</p>
      <ul className="mt-4 flex list-none flex-col gap-2 p-0">
        {sources.map((s) => (
          <li key={s.source} className="flex items-center justify-between rounded-xl border border-line p-3 text-sm">
            <span className="text-text">{s.source}</span>
            <span className="text-xs uppercase tracking-widest text-faint">{s.kind} · {s.chunks} chunks</span>
          </li>
        ))}
      </ul>
    </GlassCard>
  )
}
