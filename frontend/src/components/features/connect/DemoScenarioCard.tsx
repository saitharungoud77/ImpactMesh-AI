import { useState } from 'react'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'

// Loads the demo client database, runs the ETL on the drifted vendor file and sends payment traffic.
export function DemoScenarioCard({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const reset = async () => {
    setBusy(true)
    try {
      const r = await api.resetDemo()
      const codes = Object.entries(r.statuses).map(([code, n]) => `${n} × ${code}`).join(', ')
      setResult(`ETL run ${r.etl_run}. Sent ${r.requests} payment requests: ${codes}.`)
      onDone()
    } catch (e) {
      setResult(`Reset failed: ${(e as Error).message}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <GlassCard className="flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-2xl">
        <h2 className="text-xl font-semibold">Demo scenario</h2>
        <p className="mt-1 text-sm text-muted">
          Reloads the sample CRM database, runs <code>etl_daily_orders</code> on a vendor file whose
          <code> customer_id</code> column was renamed, then sends payment traffic. Use it before each demo.
        </p>
        {result && <p className="mt-2 text-sm text-text" role="status">{result}</p>}
      </div>
      <button type="button" className="btn" onClick={reset} disabled={busy}>
        {busy ? 'Preparing…' : 'Reset demo scenario'}
      </button>
    </GlassCard>
  )
}
