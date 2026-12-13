import { Link } from 'react-router-dom'
import { AddConnection } from '../components/features/connect/AddConnection'
import { CarsalesScenarioCard } from '../components/features/connect/CarsalesScenarioCard'
import { DataSources } from '../components/features/connect/DataSources'
import { DemoScenarioCard } from '../components/features/connect/DemoScenarioCard'
import { ServicesTable } from '../components/features/connect/ServicesTable'
import { SystemCards } from '../components/features/connect/SystemCards'
import { TableBrowser } from '../components/features/connect/TableBrowser'
import { Notice } from '../components/shared/Notice'
import { PageHeader } from '../components/shared/PageHeader'
import { useAsync } from '../hooks/useAsync'
import { api } from '../lib/api'

const postgres = (d: { postgres: { source?: { id: number }; schema?: string } }) => `${d.postgres.source?.id}-${d.postgres.schema}`

export default function ConnectPage() {
  const { data, error, reload } = useAsync(api.connections)
  return (
    <>
      <PageHeader title="Connect your systems"
        description="Agents only see what you approve. Database access goes through MCP with a read-only transaction; writes happen later, and only after approval."
        actions={<Link to="/command" className="btn no-underline">Continue to Command Center →</Link>} />
      <div className="flex flex-col gap-6">
        <DataSources onChange={reload} />
        <DemoScenarioCard onDone={reload} />
        <CarsalesScenarioCard onDone={reload} />
        {error && <Notice tone="error">Backend unreachable: {error}</Notice>}
        {data && (
          <>
            <SystemCards data={data} />
            <TableBrowser key={postgres(data)} postgres={data.postgres} />
            <ServicesTable services={data.services} onChange={reload} />
          </>
        )}
        <AddConnection onChange={reload} />
      </div>
    </>
  )
}
