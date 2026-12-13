import { Link } from 'react-router-dom'
import { StatusPill } from '../../shared/StatusPill'

interface Props {
  id: string
  prompt: string
  status: 'running' | 'completed' | 'failed'
  progress: number
}

export function RunHeader({ id, prompt, status, progress }: Props) {
  return (
    <header className="mb-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-semibold">Investigation {id}</h1>
          <StatusPill status={status} />
        </div>
        {status === 'completed' && (
          <div className="flex gap-3">
            <Link to={`/report/${id}`} className="btn no-underline">Open report →</Link>
            <Link to={`/fix/${id}`} className="btn-ghost no-underline">Review fixes</Link>
          </div>
        )}
      </div>
      <p className="m-0 max-w-4xl text-muted">“{prompt}”</p>
      <div className="h-2 overflow-hidden rounded-full bg-tint" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-r from-[#4F8BFF] to-[#8B5CF6] transition-all duration-700" style={{ width: `${progress}%` }} />
      </div>
    </header>
  )
}
