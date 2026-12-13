import type { HealthPoint } from '../../../lib/monitoringTypes'

const W = 220
const H = 56

// Health score of the last scheduled checks (0-100), oldest on the left.
export function HealthSparkline({ points }: { points: HealthPoint[] }) {
  if (points.length < 2) {
    return <span className="text-xs text-muted">{points.length ? `Health ${points[0].health}` : 'No runs yet'}</span>
  }
  const step = W / (points.length - 1)
  const y = (h: number) => H - 4 - (h / 100) * (H - 8)
  const path = points.map((p, i) => `${i * step},${y(p.health)}`).join(' ')
  const last = points[points.length - 1]
  const label = `Health trend: ${points.map((p) => p.health).join(', ')}`
  return (
    <div className="flex items-center gap-3">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <line x1="0" x2={W} y1={y(80)} y2={y(80)} stroke="currentColor" strokeOpacity=".15" strokeDasharray="3 4" />
        <polyline points={path} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx={(points.length - 1) * step} cy={y(last.health)} r="4" fill="var(--accent)" />
      </svg>
      <span className="text-2xl font-semibold text-text">{last.health}</span>
    </div>
  )
}
