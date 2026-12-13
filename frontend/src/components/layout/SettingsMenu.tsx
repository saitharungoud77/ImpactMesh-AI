import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { ThemePicker } from '../features/settings/ThemePicker'

// Gear button opening the Settings menu: who is signed in, appearance, and links to the Settings and Users pages.
export function SettingsMenu() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-label="Settings" aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(var(--ink),.18)] text-text2 hover:bg-tint">
        <GearIcon />
      </button>
      {open && (
        <div role="dialog" aria-label="Settings"
          className="absolute right-0 top-14 z-30 flex w-[300px] flex-col gap-3 rounded-2xl border border-[rgba(var(--ink),.14)] bg-[rgba(var(--deep),.97)] p-4 shadow-2xl">
          <strong className="text-[15px] text-text">Settings</strong>
          {user ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
              <div className="min-w-0">
                <span className="block text-xs uppercase tracking-widest text-faint">Signed in as</span>
                <span className="block truncate text-sm font-semibold text-text">{user.username}</span>
                <span className="text-xs text-muted">{user.role}</span>
              </div>
              <button type="button" className="btn-ghost shrink-0" onClick={() => {
                setOpen(false)
                void signOut().then(() => navigate('/'))
              }}>Sign out</button>
            </div>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)} className="text-sm">Sign in →</Link>
          )}
          <span className="text-xs uppercase tracking-widest text-faint">Appearance</span>
          <ThemePicker />
          {user && <Link to="/settings" onClick={() => setOpen(false)} className="text-sm">Model and API key settings →</Link>}
          {user?.role === 'admin' && <Link to="/users" onClick={() => setOpen(false)} className="text-sm">Manage users →</Link>}
        </div>
      )}
    </div>
  )
}

function GearIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33 1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82 1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  )
}
