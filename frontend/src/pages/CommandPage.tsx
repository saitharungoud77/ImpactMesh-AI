import { InvestigationSettings } from '../components/features/command/InvestigationSettings'
import { PromptComposer } from '../components/features/command/PromptComposer'
import { PageHeader } from '../components/shared/PageHeader'

export default function CommandPage() {
  return (
    <>
      <PageHeader eyebrow="AI Command Center" title="What should we investigate?"
        description="Describe the problem in plain language. The agents decide which systems to check." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <PromptComposer />
        <InvestigationSettings />
      </div>
    </>
  )
}
