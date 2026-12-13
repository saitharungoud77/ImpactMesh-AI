import { ModelSettings } from '../components/features/settings/ModelSettings'
import { ThemePicker } from '../components/features/settings/ThemePicker'
import { GlassCard } from '../components/shared/GlassCard'
import { PageHeader } from '../components/shared/PageHeader'

export default function SettingsPage() {
  return (
    <>
      <PageHeader eyebrow="Settings" title="Settings" description="Appearance is saved in this browser. Model settings apply to the backend until it restarts." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <GlassCard>
          <h2 className="text-lg font-semibold">Appearance</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Dark navy is the default theme.</p>
          <ThemePicker />
        </GlassCard>
        <ModelSettings />
      </div>
    </>
  )
}
