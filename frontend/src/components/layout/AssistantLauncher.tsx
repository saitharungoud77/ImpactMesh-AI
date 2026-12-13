import { useCallback, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { AssistantPanel } from '../features/assistant/AssistantPanel'

// The chat button in the bottom-right corner of every signed-in page (not on Discover). It tells the assistant
// which page is open and which investigation is shown, so answers are about the problems on screen.
export function AssistantLauncher() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  if (!user || pathname === '/') return null

  const [, page, id] = pathname.split('/')
  const investigationId = ['investigation', 'report', 'fix'].includes(page) && id ? id : undefined

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="Ask the ImpactMesh assistant"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full border-0 text-white shadow-[0_10px_30px_rgba(79,139,255,.45)] transition-transform hover:scale-110"
        style={{ background: 'linear-gradient(135deg, var(--grad-from), var(--grad-to))' }}>
        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="7" width="16" height="12" rx="3" />
          <path d="M12 3v4M9 12h.01M15 12h.01M9.5 15.5h5" />
        </svg>
      </button>
      {open && <AssistantPanel onClose={close} page={page} investigationId={investigationId} />}
    </>
  )
}
