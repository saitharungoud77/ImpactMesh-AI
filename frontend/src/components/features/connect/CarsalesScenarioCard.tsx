import { useState } from 'react'
import { api } from '../../../lib/api'
import { GlassCard } from '../../shared/GlassCard'

// Car-sales incident: stock file loaded twice (second with a renamed price column), then price-quote traffic.
export function CarsalesScenarioCard({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const reset = async () => {
    setBusy(true)
    try {
      const r = await api.resetCarsales()
      const codes = Object.entries(r.statuses).map(([code, n]) => `${n} × ${code}`).join(', ')
      setResult(`Stock runs: ${r.first_run} then ${r.second_run}. ${r.note ?? `Sent ${r.requests} quote requests: ${codes}.`}`)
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
        <h2 className="text-xl font-semibold">Car-sales scenario</h2>
        <p className="mt-1 text-sm text-muted">
          Uses your <b>carsales</b> source. Runs <code>etl_vehicle_stock</code> twice: a good stock file, then one where
          the dealer group renamed <code>on_road_price_inr</code> to <code>price_inr</code>. Then asks
          <code> inventory-api</code> (port 8103) for price quotes, so all three agents have something to find.
        </p>
        <p className="mt-1 text-xs text-faint">
          First time only: run <code>backend/sql/carsales/stock_pipeline_setup.sql</code> on carsales in pgAdmin.
        </p>
        {result && <p className="mt-2 text-sm text-text" role="status">{result}</p>}
      </div>
      <button type="button" className="btn" onClick={reset} disabled={busy}>
        {busy ? 'Preparing…' : 'Reset car-sales scenario'}
      </button>
    </GlassCard>
  )
}
