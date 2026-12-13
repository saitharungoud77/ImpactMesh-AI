import type { CustomPipeline } from '../../../lib/pipelineTypes'
import { StatusPill } from '../../shared/StatusPill'

interface Props {
  pipelines: CustomPipeline[]
  selected: number | null
  onSelect: (id: number) => void
  onDelete: (id: number) => void
}

// The pipelines made on this page; pick one to check a file for it.
export function PipelineList({ pipelines, selected, onSelect, onDelete }: Props) {
  if (!pipelines.length) {
    return <p className="m-0 text-sm text-muted">No pipelines yet. Press <b>New pipeline</b> to create one.</p>
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {pipelines.map((p) => (
        <li key={p.id}>
          <div className={`rounded-2xl border p-4 ${selected === p.id ? 'border-accent bg-tint' : 'border-line'}`}>
            <button type="button" onClick={() => onSelect(p.id)} className="w-full cursor-pointer border-0 bg-transparent p-0 text-left text-text">
              <span className="block font-semibold">{p.name}</span>
              <span className="mt-1 block text-xs text-muted">{p.source_name} → {p.target_table} · key {p.key_column}</span>
            </button>
            <div className="mt-2 flex items-center justify-between gap-2">
              {p.last_upload ? <StatusPill status={p.last_upload.status} label={`last file: ${p.last_upload.status}`} />
                : <span className="text-xs text-faint">no files yet</span>}
              <button type="button" className="chip" aria-label={`Delete pipeline ${p.name}`} onClick={() => onDelete(p.id)}>Delete</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}
