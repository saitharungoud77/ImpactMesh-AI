import type { Fix } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'

export function ApiReplay({ fix }: { fix?: Fix }) {
  if (!fix) return null
  const result = fix.result as { replayed?: number; statuses?: Record<string, number> } | null
  const total = (fix.params?.log_ids as number[] | undefined)?.length ?? 0
  const ok = result?.statuses?.['200'] ?? 0
  return (
    <GlassCard>
      <h2 className="text-lg font-semibold">API replay · {String(fix.params?.service ?? '')}</h2>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line p-4"><div className="font-display text-3xl text-danger">{total}</div><div className="text-sm text-muted">failed calls before</div></div>
        <div className="rounded-2xl border border-line p-4"><div className="font-display text-3xl text-ok">{ok}</div><div className="text-sm text-muted">× 200 OK after replay</div></div>
      </div>
      <p className="mb-0 mt-3 text-sm text-muted">
        {result ? `Replayed ${result.replayed} logged requests.` : 'Logged requests are re-sent once the data is fixed. Approve the pipeline fix first.'}
      </p>
    </GlassCard>
  )
}
