import { motion } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'

const HeroCore = lazy(() => import('./HeroCore').then((m) => ({ default: m.HeroCore })))

// The five agents float around the 3D core.
const SIGNALS = ['Database', 'API Health', 'Pipeline', 'Root Cause', 'Resolution']
const SPOTS = [[8, 42], [24, 66], [50, 0], [70, 62], [88, 24]]  // [top %, left %]
const BADGES = ['Runs locally on Ollama', 'Optional OpenAI key', 'Human approval before any change']

export function Hero() {
  return (
    <section className="grid min-h-[560px] items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <p className="eyebrow">AI-Powered Enterprise Data &amp; Application Reliability Platform</p>
        <h1 className="mt-4 text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          Detect. Understand. Resolve. Prevent.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Five specialized AI agents connect to your databases, APIs and pipelines, investigate what broke, explain why,
          and propose fixes that run only after you approve them.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/connect" className="btn no-underline">Start investigation →</Link>
          <Link to="/connect" className="btn-ghost no-underline">Connect your systems</Link>
        </div>
        <ul className="mt-8 flex list-none flex-wrap gap-2 p-0">
          {BADGES.map((b) => <li key={b} className="rounded-full border border-line px-3 py-1.5 text-sm text-muted">{b}</li>)}
        </ul>
      </motion.div>
      <div className="relative">
        <Suspense fallback={<div className="h-[420px]" />}>
          <HeroCore />
        </Suspense>
        {SIGNALS.map((s, i) => (
          <motion.span key={s} className="glass absolute px-4 py-2 font-mono text-sm font-semibold text-code"
            style={{ top: `${SPOTS[i][0]}%`, left: `${SPOTS[i][1]}%` }}
            animate={{ y: [0, -14, 0] }} transition={{ duration: 6, repeat: Infinity, delay: i * 0.8 }}>
            {s}
          </motion.span>
        ))}
      </div>
    </section>
  )
}
