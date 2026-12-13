import { InvestigationList } from '../components/features/history/InvestigationList'
import { KnowledgePanel } from '../components/features/history/KnowledgePanel'
import { Notice } from '../components/shared/Notice'
import { PageHeader } from '../components/shared/PageHeader'
import { useAsync } from '../hooks/useAsync'
import { api } from '../lib/api'

export default function HistoryPage() {
  const list = useAsync(api.investigations)
  const knowledge = useAsync(api.knowledge)
  return (
    <>
      <PageHeader eyebrow="Step 07" title="History & Knowledge"
        description="Every resolved investigation can be indexed back into the knowledge base, so the next one starts with what the team already learned." />
      {list.error && <Notice tone="error">{list.error}</Notice>}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <InvestigationList items={list.data ?? []} />
        <KnowledgePanel sources={knowledge.data ?? []} />
      </div>
    </>
  )
}
