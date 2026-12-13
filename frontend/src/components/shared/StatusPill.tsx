const TONE: Record<string, string> = {
  ok: 'text-ok bg-[rgba(52,211,153,.15)]',
  warn: 'text-warn bg-[rgba(251,146,60,.16)]',
  bad: 'text-danger bg-[rgba(248,113,113,.16)]',
  info: 'text-accent bg-[rgba(79,139,255,.16)]',
  idle: 'text-faint bg-tint',
}

const STATUS_TONE: Record<string, keyof typeof TONE> = {
  success: 'ok', applied: 'ok', completed: 'ok', fixed: 'ok', healthy: 'ok', done: 'ok',
  failed: 'bad', open: 'bad', unhealthy: 'bad', error: 'bad',
  running: 'info', working: 'info', proposed: 'info',
  rejected: 'idle', waiting: 'idle', info: 'info',
}

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const tone = STATUS_TONE[status] ?? 'warn'
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[tone]}`}>
      {label ?? status}
    </span>
  )
}
