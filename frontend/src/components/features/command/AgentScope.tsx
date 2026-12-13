import { AGENTS, DETECTION_AGENTS } from '../../../lib/agents'

interface Props {
  scope: string[]
  onChange: (scope: string[]) => void
  sourceName?: string
  available?: string[]  // agents with something to check on the source (all when not given)
}

const SYSTEM = { database: 'the active data source', api: 'the demo APIs', pipeline: 'the demo ETL pipeline' } as const
const LINKED = { database: 'database', api: 'linked API', pipeline: 'linked ETL pipeline' } as const

// Which detection agents run: real checkboxes, so on and off are unmistakable. Root cause and resolution always run.
export function AgentScope({ scope, onChange, sourceName, available }: Props) {
  const toggle = (id: string) => onChange(scope.includes(id) ? scope.filter((s) => s !== id) : [...scope, id])
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="text-base font-semibold text-text">Agents to run</legend>
      <div className="mt-3 flex flex-col gap-2">
        {DETECTION_AGENTS.map((id) => {
          const off = Boolean(available) && !available?.includes(id)  // nothing of this kind linked to the source
          return (
            <label key={id} className={`flex items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm ${off ? 'opacity-60' : 'cursor-pointer'}`}>
              <input type="checkbox" className="h-5 w-5" disabled={off} checked={!off && scope.includes(id)} onChange={() => toggle(id)} />
              <span className="font-semibold text-text">{AGENTS[id].name}</span>
              <span className="text-muted">
                {off ? `no ${id === 'api' ? 'API' : 'pipeline'} linked to ${sourceName}`
                  : `checks ${sourceName ? `${sourceName}'s ${LINKED[id]}` : SYSTEM[id]}`}
              </span>
            </label>
          )
        })}
      </div>
      <p className="m-0 mt-3 text-sm text-muted">
        {scope.length ? `Will run: ${scope.map((s) => AGENTS[s as keyof typeof AGENTS].short).join(', ')}, then Root cause and Resolution.`
          : 'Tick at least one agent.'}
      </p>
    </fieldset>
  )
}
