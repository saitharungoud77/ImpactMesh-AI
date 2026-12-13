import { useCallback, useEffect, useRef, useState } from 'react'

// Load data on mount (and when deps change); expose reload for after mutations.
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })

  // State is only set after the await, so calling this from an effect causes no extra render.
  const fetchNow = useCallback(async () => {
    try {
      setData(await loadRef.current())
      setError(null)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [])

  const reload = useCallback(async () => {
    setLoading(true)
    await fetchNow()
  }, [fetchNow])

  const key = JSON.stringify(deps)
  useEffect(() => {
    void fetchNow()
  }, [fetchNow, key])

  return { data, error, loading, reload, setData }
}
