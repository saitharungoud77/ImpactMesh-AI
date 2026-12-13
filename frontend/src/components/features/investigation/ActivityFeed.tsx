import { AnimatePresence, motion } from 'framer-motion'
import type { AgentEvent } from '../../../lib/types'
import { AgentBadge } from '../../shared/AgentBadge'
import { SeverityBadge } from '../../shared/SeverityBadge'

const time = (ts: number) => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

// Newest first; status events are shown on the graph, not here.
export function ActivityFeed({ events }: { events: AgentEvent[] }) {
  const logs = events.filter((e) => e.kind !== 'status').slice().reverse()
  return (
    <section className="glass p-5" aria-live="polite">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Agent activity</h2>
        <span className="text-xs text-faint">{logs.length} events</span>
      </div>
      <ol className="mt-3 flex max-h-[440px] list-none flex-col gap-2 overflow-y-auto p-0">
        <AnimatePresence initial={false}>
          {logs.map((e) => (
            <motion.li key={e.seq} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-3 rounded-xl border border-line p-3 text-sm">
              <AgentBadge agent={e.agent} />
              <p className={`m-0 flex-1 ${e.kind === 'error' ? 'text-danger' : 'text-text2'}`}>{e.text}</p>
              {e.severity && <SeverityBadge severity={e.severity} />}
              <time className="shrink-0 font-mono text-xs text-faint">{time(e.ts)}</time>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </section>
  )
}
