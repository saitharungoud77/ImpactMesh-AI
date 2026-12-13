import { Link } from 'react-router-dom'
import { api } from '../../../lib/api'
import { useAsync } from '../../../hooks/useAsync'
import { GlassCard } from '../../shared/GlassCard'

export function InvestigationSettings() {
  const { data: llm } = useAsync(api.settings)
  const rows = [
    ['Depth', 'Full profiling of every table in the approved schema'],
    ['Database access', 'MCP server, read-only transaction'],
    ['Model', llm ? `${llm.provider === 'ollama' ? 'Ollama' : 'OpenAI'} · ${llm.model}` : '…'],
    ['Knowledge', 'ChromaDB (RAG) over docs and past incidents'],
    ['Human approval before any write', 'Always on'],
  ]
  return (
    <GlassCard>
      <h2 className="text-base font-semibold">Investigation settings</h2>
      <dl className="mt-3 grid gap-3">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs uppercase tracking-widest text-faint">{k}</dt>
            <dd className="m-0 text-sm text-text">{v}</dd>
          </div>
        ))}
      </dl>
      <Link to="/settings" className="mt-4 inline-block text-sm">Change model →</Link>
    </GlassCard>
  )
}
