import { motion } from 'framer-motion'
import { AGENTS } from '../../../lib/agents'
import type { AgentId } from '../../../lib/types'
import { AgentBadge } from '../../shared/AgentBadge'
import type { NodeState } from './agentStatus'

// Node positions in % of the graph box.
const POS: Record<AgentId, [number, number]> = {
  orchestrator: [12, 50], database: [37, 17], api: [37, 50], pipeline: [37, 83], rca: [63, 50], resolution: [88, 50],
}
const EDGES: [AgentId, AgentId][] = [
  ['orchestrator', 'database'], ['orchestrator', 'api'], ['orchestrator', 'pipeline'],
  ['database', 'rca'], ['api', 'rca'], ['pipeline', 'rca'], ['rca', 'resolution'],
]
const LABEL = { waiting: 'Waiting', working: 'Working…', done: 'Done', skipped: 'Not in scope' }

export function AgentGraph({ states }: { states: Record<AgentId, NodeState> }) {
  return (
    <div className="glass relative h-[440px] min-w-[620px] overflow-hidden">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {EDGES.map(([a, b]) => {
          const live = states[a].status === 'done' && states[b].status !== 'skipped'
          return (
            <line key={`${a}-${b}`} x1={POS[a][0]} y1={POS[a][1]} x2={POS[b][0]} y2={POS[b][1]}
              stroke={live ? 'url(#edge)' : 'rgba(var(--ink),.15)'} vectorEffect="non-scaling-stroke"
              style={{ strokeWidth: live ? 2 : 1, strokeDasharray: '6 4', animation: live ? 'dash 0.8s linear infinite' : undefined }} />
          )
        })}
        <defs>
          <linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0"><stop offset="0" stopColor="#4F8BFF" /><stop offset="1" stopColor="#8B5CF6" /></linearGradient>
        </defs>
      </svg>
      {(Object.keys(POS) as AgentId[]).map((id) => {
        const s = states[id]
        return (
          <motion.div key={id} className="absolute w-[158px] -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${POS[id][0]}%`, top: `${POS[id][1]}%` }}
            animate={s.status === 'working' ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={{ duration: 1.4, repeat: s.status === 'working' ? Infinity : 0 }}>
            <div className={`glass flex items-center gap-2.5 bg-[rgb(var(--deep))]! p-3 ${s.status === 'skipped' ? 'opacity-40' : ''}`}
              style={s.status === 'working' ? { boxShadow: `0 0 0 1px ${AGENTS[id].color}, 0 0 30px rgba(79,139,255,.35)` } : undefined}>
              <AgentBadge agent={id} />
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-text">{AGENTS[id].short}</div>
                <div className="text-xs text-muted">{LABEL[s.status]}{s.findings ? ` · ${s.findings} found` : ''}</div>
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
