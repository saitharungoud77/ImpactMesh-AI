import { DriftPanel } from '../components/features/monitoring/DriftPanel'
import { SchedulesPanel } from '../components/features/monitoring/SchedulesPanel'
import { PageHeader } from '../components/shared/PageHeader'

// "Prevent": checks that run on their own, and a guard that stops drifted files before they load.
export default function MonitoringPage() {
  return (
    <>
      <PageHeader eyebrow="Prevent" title="Monitoring"
        description="Catch problems before anyone asks: scheduled checks with alerts, and a drift guard on every pipeline." />
      <div className="flex flex-col gap-6">
        <SchedulesPanel />
        <DriftPanel />
      </div>
    </>
  )
}
