import { AGENTS } from '../../lib/agents'
import type { AgentId } from '../../lib/types'

export function AgentBadge({ agent, size = 'sm' }: { agent: AgentId; size?: 'sm' | 'lg' }) {
  const a = AGENTS[agent]
  const box = size === 'lg' ? 'h-12 w-12 text-sm' : 'h-8 min-w-8 px-1 text-[11px]'
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-xl font-mono font-semibold ${box}`}
      style={{ color: a.color, background: a.tint }}>
      {a.tag}
    </span>
  )
}
