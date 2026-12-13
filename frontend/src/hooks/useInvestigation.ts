import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, eventsUrl } from '../lib/api'
import type { AgentEvent } from '../lib/types'

// The investigation in the URL, or the most recent one.
export function useInvestigationId(): { id: string | null; loading: boolean } {
  const { id } = useParams()
  const [latest, setLatest] = useState<string | null>(null)
  const [loading, setLoading] = useState(!id)
  useEffect(() => {
    if (id) return
    api.investigations()
      .then((list) => setLatest(list[0]?.id ?? null))
      .catch(() => setLatest(null))
      .finally(() => setLoading(false))
  }, [id])
  return { id: id ?? latest, loading }
}

// Live agent events over SSE, revealed one every PACE_MS so people can follow the agents.
// Finished investigations replay their stored events the same way.
const PACE_MS = 220

export function useAgentEvents(id: string | null) {
  // Events are stored with the id they belong to, so a new id starts empty without resetting state in the effect.
  const [state, setState] = useState<{ id: string | null; list: AgentEvent[] }>({ id: null, list: [] })
  useEffect(() => {
    if (!id) return
    const queue: AgentEvent[] = []
    const timer = setInterval(() => {
      const next = queue.shift()
      if (next) setState((prev) => ({ id, list: prev.id === id ? [...prev.list, next] : [next] }))
    }, PACE_MS)
    const source = new EventSource(eventsUrl(id))
    source.onmessage = (msg) => {
      const event = JSON.parse(msg.data) as AgentEvent
      queue.push(event)
      if (event.kind === 'done' || event.kind === 'error') source.close()
    }
    source.onerror = () => source.close()
    return () => {
      source.close()
      clearInterval(timer)
    }
  }, [id])
  return state.id === id ? state.list : []
}
