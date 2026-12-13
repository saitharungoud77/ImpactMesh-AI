import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import type { AlertFeed } from '../../lib/monitoringTypes'

const POLL_MS = 20000
const DOT = { critical: 'bg-danger', warning: 'bg-warn', info: 'bg-accent' } as const

// Bell in the top bar: alerts from scheduled checks and the drift guard, refreshed every 20 s.
export function AlertsBell() {
  const [feed, setFeed] = useState<AlertFeed>({ alerts: [], unread: 0 })
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // Close on a click outside the panel or on Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const load = useCallback(async () => {
    try {
      setFeed(await api.alerts())
    } catch {
      /* backend offline: keep the last list */
    }
  }, [])

  useEffect(() => {
    const tick = () => void load()  // first load right after mount, then every POLL_MS
    const first = window.setTimeout(tick, 0)
    const timer = window.setInterval(tick, POLL_MS)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
    }
  }, [load])

  const readAll = async () => {
    await api.readAlerts()
    await load()
  }

  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        aria-label={`Alerts${feed.unread ? `, ${feed.unread} unread` : ''}`}
        className="relative grid size-11 place-items-center rounded-full border border-line bg-tint text-text">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {feed.unread > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-danger px-1 text-[11px] font-bold text-[#070b1f]">
            {feed.unread > 9 ? '9+' : feed.unread}
          </span>
        )}
      </button>
      {open && (
        <div className="glass absolute right-0 top-14 z-30 w-[380px] max-w-[90vw] p-4" role="dialog" aria-label="Alerts">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-text">Alerts</span>
            {feed.unread > 0 && <button type="button" className="chip" onClick={() => void readAll()}>Mark all read</button>}
          </div>
          <ul className="m-0 mt-3 flex max-h-[420px] list-none flex-col gap-2 overflow-y-auto p-0">
            {feed.alerts.map((a) => (
              <li key={a.id} className={`rounded-xl border border-line p-3 ${a.read ? 'opacity-70' : ''}`}>
                <div className="flex items-start gap-2">
                  <span className={`mt-1.5 size-2 flex-none rounded-full ${DOT[a.level]}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="m-0 text-sm font-semibold text-text">{a.title}</p>
                    <p className="m-0 mt-1 text-xs text-muted">{a.message}</p>
                    <p className="m-0 mt-1 text-xs text-faint">
                      {new Date(a.created_at).toLocaleString()}
                      {a.investigation_id && <> · <Link to={`/report/${a.investigation_id}`} onClick={() => setOpen(false)}>Open report</Link></>}
                    </p>
                  </div>
                </div>
              </li>
            ))}
            {!feed.alerts.length && <li className="text-sm text-muted">No alerts yet. Add a scheduled check on the Monitoring page.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
