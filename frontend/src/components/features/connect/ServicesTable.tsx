import { api } from '../../../lib/api'
import type { Service } from '../../../lib/types'
import { GlassCard } from '../../shared/GlassCard'
import { StatusPill } from '../../shared/StatusPill'

const SWITCHES: { key: keyof Service['chaos']; label: string; on: Service['chaos'] }[] = [
  { key: 'latency_ms', label: '+1.2 s latency', on: { latency_ms: 1200 } },
  { key: 'require_auth', label: 'Require auth', on: { require_auth: true } },
  { key: 'drop_field', label: 'Drop a field', on: { drop_field: 'currency' } },
]

// Registered APIs with chaos switches, so the API agent has something to find.
export function ServicesTable({ services, onChange }: { services: Service[]; onChange: () => void }) {
  const toggle = async (svc: Service, sw: (typeof SWITCHES)[number]) => {
    const active = Boolean(svc.chaos[sw.key])
    const next = { ...svc.chaos }
    if (active) delete next[sw.key]
    else Object.assign(next, sw.on)
    await api.setChaos(svc.name, next)
    onChange()
  }
  return (
    <GlassCard>
      <h2 className="text-xl font-semibold">Connected services</h2>
      <p className="mt-1 text-sm text-muted">Chaos switches break a mock service on purpose. Traffic sent while one is on shows up in the next investigation.</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-faint">
            <tr><th className="py-2 font-medium">Service</th><th className="font-medium">Base URL</th><th className="font-medium">Status</th><th className="font-medium">Chaos</th></tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.name} className="border-t border-line">
                <td className="py-3 font-medium text-text">{s.name}</td>
                <td className="font-mono text-xs text-muted">{s.base_url}</td>
                <td><StatusPill status={s.healthy ? 'healthy' : 'unhealthy'} /></td>
                <td className="flex flex-wrap gap-2 py-2">
                  {SWITCHES.map((sw) => (
                    <button key={sw.key} type="button" className="chip" aria-pressed={Boolean(s.chaos[sw.key])} onClick={() => toggle(s, sw)}>
                      {sw.label}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
