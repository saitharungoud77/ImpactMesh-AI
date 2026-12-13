import { motion } from 'framer-motion'

const STEPS = [
  ['Connect via MCP', 'Connect a database; read its approved schema and metadata.'],
  ['Data quality', 'Pipeline files are checked before they load: duplicates, empty values, wrong formats. You approve what goes in.'],
  ['Prompt', 'Describe the problem in plain language.'],
  ['Profile data', 'Run profiling queries, logs and API probes.'],
  ['Retrieve knowledge', 'RAG over docs, rules and past incidents.'],
  ['Agents correlate', 'Findings are linked across systems.'],
  ['Root cause', 'Evidence, severity and suggested fixes.'],
  ['Approve & validate', 'You approve, it runs, then re-checks.'],
]

export function HowItWorks() {
  return (
    <section className="mt-24">
      <p className="eyebrow">How it works</p>
      <h2 className="mt-2 text-4xl font-semibold">From a sentence to a verified fix</h2>
      <ol className="mt-8 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([title, text], i) => (
          <motion.li key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: i * 0.06 }}
            whileHover={{ scale: 1.08, transition: { duration: 0.2, delay: 0 } }}
            className="glass relative cursor-default p-4 transition-[box-shadow,border-color] duration-200 hover:z-10 hover:border-[rgba(79,139,255,.7)] hover:shadow-[0_0_0_1px_rgba(79,139,255,.5),0_0_36px_rgba(79,139,255,.45),0_0_70px_rgba(139,92,246,.3)]">
            <span className="font-mono text-xs text-eyebrow">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-2 text-base font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  )
}
