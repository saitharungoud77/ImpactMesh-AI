import { Link } from 'react-router-dom'
import type { Validation } from '../../../lib/types'

interface Props {
  invId: string
  score: number
  fixCount: number
  validation: Validation | null
}

// Light card inside the answer band: the score when the investigation ran, and the next step.
export function HealthCard({ invId, score, fixCount, validation }: Props) {
  const tone = score >= 80 ? 'text-ok' : score >= 60 ? 'text-warn' : 'text-danger'
  return (
    <div className="glass flex flex-1 basis-60 flex-col justify-between gap-4 p-6">
      <div>
        <p className="text-sm font-semibold text-muted">Health score</p>
        <div className="mt-2 flex items-baseline gap-3">
          <span className={`font-display text-6xl font-bold leading-none ${tone}`}>{score}</span>
        </div>
        <p className="mt-2 text-sm text-muted">
          {validation
            ? 'When the problem was found. The score after fixes is on Fix & Validate.'
            : `Approve the ${fixCount} proposed fixes, then re-scan to measure the gain.`}
        </p>
      </div>
      <Link to={`/fix/${invId}`} className="flex min-h-12 items-center justify-center rounded-xl bg-signal px-4 font-semibold text-white no-underline hover:brightness-110">
        {validation ? 'See fix results' : 'Review and approve fixes'}
      </Link>
    </div>
  )
}
