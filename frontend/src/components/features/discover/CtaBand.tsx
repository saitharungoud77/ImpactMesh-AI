import { Link } from 'react-router-dom'

export function CtaBand() {
  return (
    <section className="glass mt-24 flex flex-wrap items-center justify-between gap-6 p-10">
      <div>
        <h2 className="text-3xl font-semibold">See the agents work on your data</h2>
        <p className="mt-2 text-muted">Connect PostgreSQL, a REST API or a pipeline, ask a question, and watch the live investigation unfold.</p>
      </div>
      <Link to="/connect" className="btn no-underline">Start investigation →</Link>
    </section>
  )
}
