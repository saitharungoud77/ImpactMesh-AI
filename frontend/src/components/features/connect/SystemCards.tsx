import type { Connections } from '../../../lib/types'
import { StatusPill } from '../../shared/StatusPill'

export function SystemCards({ data }: { data: Connections }) {
  const { postgres, services, pipeline, knowledge } = data
  const run = pipeline.last_run
  const cards = [
    { title: postgres.source?.name ?? 'PostgreSQL', status: postgres.ok ? 'healthy' : 'failed', label: postgres.ok ? 'Connected' : 'Unreachable',
      lines: [`${postgres.dsn} · via MCP · read-only`, postgres.ok ? `${postgres.tables?.length ?? 0} tables in ${postgres.schema}` : postgres.error ?? ''] },
    { title: 'REST APIs', status: services.every((s) => s.healthy) ? 'healthy' : 'failed',
      label: `${services.length} registered`, lines: [services.map((s) => s.name).join(' · '), 'OpenAPI spec + request logs'] },
    { title: 'ETL pipeline', status: run?.status ?? 'waiting', label: run ? `Last run ${run.status}` : 'No runs yet',
      lines: [pipeline.job, run ? `${run.rows_loaded}/${run.rows_in} rows · run #${run.id}` : 'Reset the demo to run it'] },
    { title: 'Docs & knowledge', status: knowledge.length ? 'healthy' : 'waiting', label: `${knowledge.length} docs`,
      lines: ['RAG · ChromaDB', `${knowledge.reduce((n, k) => n + k.chunks, 0)} chunks indexed`] },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <article key={c.title} className="glass p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold">{c.title}</h3>
            <StatusPill status={c.status} label={c.label} />
          </div>
          {c.lines.map((l) => <p key={l} className="mt-2 break-words text-sm text-muted">{l}</p>)}
        </article>
      ))}
    </div>
  )
}
