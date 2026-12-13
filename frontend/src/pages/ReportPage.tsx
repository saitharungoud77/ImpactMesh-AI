import { Link } from 'react-router-dom'
import { AnswerBand } from '../components/features/report/AnswerBand'
import { IssuesTable } from '../components/features/report/IssuesTable'
import { Notice } from '../components/shared/Notice'
import { useAsync } from '../hooks/useAsync'
import { useInvestigationId } from '../hooks/useInvestigation'
import { api } from '../lib/api'

export default function ReportPage() {
  const { id, loading } = useInvestigationId()
  const { data: inv, error } = useAsync(() => (id ? api.investigation(id) : Promise.resolve(null)), [id])

  if (loading) return <Notice>Loading…</Notice>
  if (!id) return <Notice>No report yet. <Link to="/command">Run an investigation first.</Link></Notice>
  if (error) return <Notice tone="error">{error}</Notice>
  if (!inv) return <Notice>Loading report…</Notice>
  if (!inv.report && inv.status === 'failed') {
    return (
      <Notice tone="error">
        <p className="m-0 font-semibold">Investigation {id} failed, so there is no report.</p>
        <p className="m-0 mt-2 font-mono text-xs">{inv.error ?? 'No error message was recorded.'}</p>
        <p className="m-0 mt-3"><Link to={`/investigation/${id}`}>See every step on Live Investigation</Link> ·{' '}
          <Link to="/command">Run a new investigation</Link></p>
      </Notice>
    )
  }
  if (!inv.report) return <Notice>Investigation {id} is {inv.status}. <Link to={`/investigation/${id}`}>Watch it live.</Link></Notice>

  const { summary, findings, root_cause } = inv.report
  return (
    <div className="flex flex-col gap-8">
      <AnswerBand invId={inv.id} rc={root_cause} score={summary.health_score}
        fixCount={inv.fixes.length} validation={inv.validation} source={inv.report.source} />
      <section id="all-issues" aria-label="All issues and evidence" className="scroll-mt-24">
        <IssuesTable findings={findings} linked={root_cause?.linked_findings ?? []} />
      </section>
    </div>
  )
}
