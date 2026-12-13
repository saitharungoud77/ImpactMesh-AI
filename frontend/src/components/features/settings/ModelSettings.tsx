import { useState, type FormEvent } from 'react'
import { api } from '../../../lib/api'
import { useAsync } from '../../../hooks/useAsync'
import { GlassCard } from '../../shared/GlassCard'

// Ollama is the default. An OpenAI key switches to a cloud model; the backend keeps it in memory only.
export function ModelSettings() {
  const { data, setData } = useAsync(api.settings)
  const [status, setStatus] = useState<string | null>(null)

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      const next = await api.saveSettings({
        provider: String(form.get('provider')),
        model: String(form.get('model') || '') || undefined,
        openai_api_key: String(form.get('key') || '') || undefined,
      })
      setData(next)
      setStatus(`Saved. Using ${next.provider} · ${next.model}.`)
    } catch (err) {
      setStatus(`Failed: ${(err as Error).message}`)
    }
  }

  if (!data) return <GlassCard><p className="m-0 text-muted">Loading model settings…</p></GlassCard>
  return (
    <GlassCard>
      <h2 className="text-lg font-semibold">AI model</h2>
      <p className="mt-1 text-sm text-muted">The model writes the root-cause narrative. Detection, correlation and SQL are deterministic.</p>
      <form onSubmit={save} className="mt-4 grid gap-4" key={data.provider}>
        <fieldset className="m-0 flex flex-wrap gap-4 border-0 p-0">
          <legend className="mb-2 text-sm text-muted">Provider</legend>
          <label className="flex items-center gap-2 text-sm text-text"><input type="radio" name="provider" value="ollama" defaultChecked={data.provider === 'ollama'} /> Ollama (local, default)</label>
          <label className="flex items-center gap-2 text-sm text-text"><input type="radio" name="provider" value="openai" defaultChecked={data.provider === 'openai'} /> OpenAI (cloud, optional)</label>
        </fieldset>
        <label className="text-sm text-muted">Model<input name="model" className="field mt-1" defaultValue={data.model} /></label>
        <label className="text-sm text-muted">
          OpenAI API key {data.has_openai_key && '(one is set)'}
          <input name="key" type="password" autoComplete="off" className="field mt-1" placeholder="sk-…" />
        </label>
        <button type="submit" className="btn justify-self-start">Save</button>
      </form>
      {status && <p role="status" className="mb-0 mt-3 text-sm text-text">{status}</p>}
    </GlassCard>
  )
}
