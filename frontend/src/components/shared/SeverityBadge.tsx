import type { Severity } from '../../lib/types'

const TONE: Record<Severity, string> = {
  High: 'text-danger bg-[rgba(248,113,113,.16)]',
  Medium: 'text-warn bg-[rgba(251,146,60,.16)]',
  Low: 'text-sky bg-[rgba(56,189,248,.14)]',
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[severity]}`}>{severity}</span>
}
