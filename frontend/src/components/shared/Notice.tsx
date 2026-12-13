import type { ReactNode } from 'react'

// Empty, loading and error states share one quiet card.
export function Notice({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
      className={`glass p-6 text-sm ${tone === 'error' ? 'text-danger' : 'text-muted'}`}>
      {children}
    </div>
  )
}
