import type { Finding, Fix } from '../../../lib/types'
import { CodeBlock } from '../../shared/CodeBlock'
import { GlassCard } from '../../shared/GlassCard'
import { SeverityBadge } from '../../shared/SeverityBadge'
import { StatusPill } from '../../shared/StatusPill'
import { ApproveBox } from './ApproveBox'

interface Props {
  invId: string
  fix: Fix
  findings: Finding[]
  onChange: () => void
}

const STEP = 'm-0 text-xs font-semibold uppercase tracking-wide text-faint'

// One fix in review order: the problem it solves, the solution, the human approval, then the result.
export function FixDetail({ invId, fix, findings, onChange }: Props) {
  const problems = findings.filter((f) => fix.finding_ids.includes(f.id))
  return (
    <GlassCard className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{fix.title}</h2>
        <StatusPill status={fix.status} />
      </div>
      <p className={STEP}>1 · Problem</p>
      {problems.length === 0 && <p className="m-0 text-sm text-muted">Prevents the issues of this investigation from coming back.</p>}
      {problems.map((p) => (
        <p key={p.id} className="m-0 flex flex-wrap items-center gap-2 text-sm">
          <SeverityBadge severity={p.severity} />
          <span className="font-semibold">{p.issue}</span>
          <span className="text-muted">{p.source}{p.column ? `.${p.column}` : ''} · {p.affected} affected</span>
        </p>
      ))}
      <p className={STEP}>2 · Solution</p>
      <p className="m-0 text-muted">{fix.rationale}</p>
      <CodeBlock label={`${fix.kind} · ${fix.impact ?? ''}`} code={fix.code} />
      {fix.rollback && <CodeBlock label="Rollback" code={fix.rollback} />}
      <p className={STEP}>3 · Approval</p>
      <ApproveBox key={fix.id} invId={invId} fix={fix} onChange={onChange} />
      {fix.status !== 'proposed' && (
        <p className="m-0 text-sm text-muted">{fix.status}{fix.approved_by ? ` by ${fix.approved_by}` : ''}</p>
      )}
      {fix.result && <CodeBlock label={`Result${fix.approved_by ? ` · approved by ${fix.approved_by}` : ''}`} code={summarize(fix.result)} />}
    </GlassCard>
  )
}

// Pipeline results carry the whole run record; show its steps instead.
function summarize(result: Record<string, unknown>): string {
  const run = result.run as { id: number; status: string; steps: { step: string; status: string }[] } | undefined
  if (!run) return JSON.stringify(result, null, 2)
  return `run #${run.id}: ${run.status}\n` + run.steps.map((s) => `${s.status === 'ok' ? '✓' : '✕'} ${s.step}`).join('\n')
}
