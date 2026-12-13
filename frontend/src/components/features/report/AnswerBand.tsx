import type { RootCause, SourceRef, Validation } from '../../../lib/types'
import { HealthCard } from './HealthCard'

interface Props {
  invId: string
  rc: RootCause | null
  score: number
  fixCount: number
  validation: Validation | null
  source?: SourceRef
}

const LAYER = { origin: 'Source', pipeline: 'Pipeline', database: 'Database', api: 'API' } as const

// The answer first: one headline, the cause-and-effect chain, then the evidence it rests on.
export function AnswerBand({ invId, rc, score, fixCount, validation, source }: Props) {
  const chain = rc?.chain ?? []
  const first = chain[0]
  const last = chain[chain.length - 1]
  const sources = [...new Set(rc?.documents.map((d) => d.source) ?? [])]

  return (
    <section aria-labelledby="answer" className="flex flex-wrap gap-8 rounded-3xl bg-band p-8 text-band-text">
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
        <p className="text-sm font-semibold text-band-muted">
          {first ? 'ROOT CAUSE FOUND' : 'INVESTIGATION RESULT'} · {invId}
          {source && ` · ${source.name} (${source.schema})`}
          {rc && ` · confidence ${Math.round(rc.confidence * 100)}%`}
        </p>
        <h1 id="answer" className="max-w-3xl text-3xl font-semibold leading-tight text-band-text md:text-4xl">
          {first ? `${first.title}.` : 'No single root cause links these findings.'}
        </h1>
        {last && last !== first && <p className="-mt-2 text-lg text-band-muted">Impact: {last.title}</p>}

        {chain.length > 0 && (
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-2.5 p-0">
            {chain.map((step, i) => {
              const alert = i === chain.length - 1 && chain.length > 1
              return (
                <li key={step.finding_id} className={`flex flex-col gap-1 rounded-xl p-3.5 ${alert ? 'bg-band-alert' : 'bg-band-card'}`}>
                  <span className={`text-xs ${alert ? 'text-band-alert-text' : 'text-band-muted'}`}>{i + 1} · {LAYER[step.layer]}</span>
                  <span className="text-sm font-semibold">{step.title}</span>
                  <span className="text-xs text-band-muted">{step.detail}</span>
                </li>
              )
            })}
          </ol>
        )}

        {rc && <p className="max-w-3xl leading-relaxed text-band-text/85">{rc.narrative}</p>}
        {rc && (
          <p className="text-sm text-band-muted">
            Sources: {sources.join(', ') || 'none'} ·{' '}
            {rc.model ? `written by ${rc.model.provider} · ${rc.model.model}` : 'template text (no LLM reachable)'}
          </p>
        )}
      </div>
      <HealthCard invId={invId} score={score} fixCount={fixCount} validation={validation} />
    </section>
  )
}
