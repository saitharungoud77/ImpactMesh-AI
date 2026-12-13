import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { MeshArt } from '../components/features/auth/MeshArt'
import { useAuth } from '../hooks/useAuth'
import '../styles/login.css'

// Sign-in page, outside the app shell. The mesh has its own column, so it never runs under the card.
// Same message for every failure so names cannot be guessed.
export default function LoginPage() {
  const { user, signIn } = useAuth()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [welcome, setWelcome] = useState(false)  // hold the page a moment to show the green mesh
  // After sign-in open the page asked for; from Discover (or none) the app starts at Connect.
  const asked = (location.state as { from?: string } | null)?.from
  const from = !asked || asked === '/' || asked === '/login' ? '/connect' : asked

  if (user && !welcome) return <Navigate to={from} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setWelcome(true)
    try {
      await signIn(username, password)
      setTimeout(() => setWelcome(false), 1100)
    } catch (err) {
      setWelcome(false)
      setError((err as Error).message)
      setPassword('')
    } finally {
      setBusy(false)
    }
  }

  const done = Boolean(user) && welcome

  return (
    <main className="mx-auto grid min-h-screen max-w-[1120px] items-center gap-16 px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="hidden justify-center lg:flex">
        <MeshArt state={done ? 'ok' : error ? 'bad' : 'idle'} />
      </div>
      <form onSubmit={(e) => void submit(e)} className="login-card glass flex w-full max-w-[400px] flex-col gap-5 p-8">
        <div className="flex items-center gap-2.5 font-display text-[22px] font-semibold text-text">
          <span className="core-mini" aria-hidden="true" /> ImpactMesh AI
        </div>
        <div>
          <h1 className="m-0 text-2xl font-semibold">{done ? 'Welcome back' : 'Sign in'}</h1>
          <p className="m-0 mt-1 text-sm text-muted">{done ? 'Connecting your agents…' : 'Ask your admin for an account.'}</p>
        </div>
        <label className="flex flex-col gap-1.5 text-sm text-muted">Username or email
          <input className="field" autoComplete="username" autoFocus required value={username}
            onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">Password
          <input className="field" type="password" autoComplete="current-password" required value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="m-0 text-sm text-danger">{error}</p>}
        <button type="submit" className="btn" disabled={busy || done || !username || !password}>
          {busy ? 'Signing in…' : done ? 'Signed in' : 'Sign in'}
        </button>
        <Link to="/" className="text-center text-sm">← Back to home</Link>
      </form>
    </main>
  )
}
