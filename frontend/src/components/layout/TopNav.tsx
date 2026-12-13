import { Link, NavLink, useLocation } from 'react-router-dom'
import { AlertsBell } from './AlertsBell'
import { NAV_ITEMS } from './nav'
import { SettingsMenu } from './SettingsMenu'
import { useAuth } from '../../hooks/useAuth'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-3 py-2.5 text-sm no-underline transition-colors ${
    isActive ? 'bg-[rgba(79,139,255,.2)] text-text' : 'text-muted hover:bg-tint hover:text-text'
  }`

// Top navigation only: the design has no sidebar. On Discover only the logo (centred)
// shows; the working pages appear once you are inside the app. The logo is the way back to Discover.
export function TopNav() {
  const { user } = useAuth()
  const home = useLocation().pathname === '/'
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[rgba(var(--deep),.75)] px-6 py-3.5 backdrop-blur-xl lg:px-10">
      <Link to="/" className={`flex items-center gap-2.5 font-display text-[19px] font-semibold text-text no-underline ${
        home ? 'mx-auto' : ''}`}>
        <span className="core-mini" aria-hidden="true" />
        ImpactMesh AI
      </Link>
      {!home && (
        <nav aria-label="Main" className="flex flex-wrap gap-0.5">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
      {!home && (  // Discover keeps only the centred logo; its own buttons start the app
        <div className="relative ml-auto flex items-center gap-2.5">
          {user && <AlertsBell />}
          {user && <SettingsMenu />}
        </div>
      )}
    </header>
  )
}
