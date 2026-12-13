import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { createPortal } from 'react-dom'
import { api, type ChatMessage } from '../../../lib/api'

// Starter questions for the page the chat was opened on.
const SUGGESTIONS: Record<string, string[]> = {
  connect: ['How do I add my own database?', 'What does Reset car-sales scenario do?', 'Which APIs and pipelines are linked?'],
  pipelines: ['How do I create a Data Quality pipeline?', 'What is the difference between Fix and load and Load clean rows?', 'Where do held-back rows go?'],
  command: ['Give me a good prompt for carsales', 'Which agents should I tick?', 'What will the investigation check?'],
  investigation: ['What are the agents doing right now?', 'What has been found so far?'],
  report: ['Explain the root cause in simple words', 'Which problems are the most serious?', 'What should I do next?'],
  fix: ['Which fix solves which problem?', 'Why is my score not 100?', 'Do I need to run the SQL fix?'],
  monitoring: ['How does the drift guard work?', 'How do I add a scheduled check?'],
}
const GENERAL = ['What does ImpactMesh do?', 'What do the five agents check?', 'What happened in my latest investigation?']

// Shows **bold** from the model as real bold text; everything else stays plain text (no HTML injection).
function Rich({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part)}</>
}

interface Props {
  onClose: () => void
  page?: string             // the page the chat was opened on
  investigationId?: string  // the investigation shown on that page, if any
}

// Slide-in chat about ImpactMesh and the problems on the current page (backend: /api/assistant/chat).
export function AssistantPanel({ onClose, page, investigationId }: Props) {
  const suggestions = (page && SUGGESTIONS[page]) || GENERAL
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    input.current?.focus()
  }, [])
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const send = async (question: string) => {
    const q = question.trim()
    if (!q || busy) return
    const next: ChatMessage[] = [...messages, { role: 'user', content: q }]
    setMessages(next)
    setText('')
    setBusy(true)
    try {
      const r = await api.assistantChat(next, { page, investigation_id: investigationId })
      setMessages([...next, { role: 'assistant', content: r.reply }])
    } catch (e) {
      setMessages([...next, { role: 'assistant', content: `Something went wrong: ${(e as Error).message}` }])
    } finally {
      setBusy(false)
    }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); void send(text) }
  const onEnter = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(text) }
  }

  // Rendered into <body> so the page's route animation (a CSS transform) can't offset the fixed panel.
  return createPortal(
    <>
      <button type="button" aria-label="Close assistant" onClick={onClose}
        className="fixed inset-0 z-50 cursor-pointer border-0 bg-[rgba(3,6,20,.55)] backdrop-blur-sm" />
      <motion.aside role="dialog" aria-modal="true" aria-label="Ask ImpactMesh"
        initial={{ x: '100%' }} animate={{ x: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        className="fixed inset-y-0 right-0 z-[51] flex w-[min(460px,100vw)] flex-col border-l border-line bg-bg text-text2">
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <span className="eyebrow">Ask ImpactMesh</span>
          <button type="button" onClick={onClose} aria-label="Close" className="chip">✕</button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 py-5" aria-live="polite">
          {messages.length === 0 && (
            <div>
              <h2 className="text-2xl font-semibold">How can I help?</h2>
              <p className="m-0 mt-2 text-sm text-muted">
                Ask about this page, the problems found{investigationId ? ` in ${investigationId}` : ''}, which fix solves
                what, or how to use ImpactMesh.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                {suggestions.map((s) => (
                  <button key={s} type="button" className="chip text-left" onClick={() => void send(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          <div className="flex flex-col gap-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                m.role === 'user' ? 'self-end bg-[linear-gradient(135deg,var(--grad-from),var(--grad-to))] text-white' : 'glass self-start'}`}>
                {m.role === 'assistant' ? <Rich text={m.content} /> : m.content}
              </div>
            ))}
            {busy && <div className="glass self-start px-4 py-3 text-sm text-muted" aria-label="Thinking">Thinking…</div>}
            <div ref={end} />
          </div>
        </div>
        <form onSubmit={submit} className="flex gap-2 border-t border-line p-4">
          <label htmlFor="ask-input" className="sr-only">Your question</label>
          <textarea id="ask-input" ref={input} rows={2} value={text} onChange={(e) => setText(e.target.value)}
            onKeyDown={onEnter} maxLength={2000} placeholder="Ask about ImpactMesh…" className="field min-w-0 flex-1 resize-none" />
          <button type="submit" disabled={busy || !text.trim()} className="btn">Send</button>
        </form>
      </motion.aside>
    </>,
    document.body,
  )
}
