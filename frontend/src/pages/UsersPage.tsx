import { AddUserForm } from '../components/features/users/AddUserForm'
import { UserTable } from '../components/features/users/UserTable'
import { useAuth } from '../hooks/useAuth'
import { Notice } from '../components/shared/Notice'
import { PageHeader } from '../components/shared/PageHeader'
import { useAsync } from '../hooks/useAsync'
import { authApi } from '../lib/authApi'

export default function UsersPage() {
  const { user } = useAuth()
  const users = useAsync(() => (user?.role === 'admin' ? authApi.users() : Promise.resolve([])), [user?.role])
  if (user?.role !== 'admin') return <Notice>Only admins can manage users.</Notice>
  return (
    <>
      <PageHeader eyebrow="Admin" title="Users"
        description="Who can sign in and what they can do. Approvals and loads record the signed-in user's name." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <AddUserForm onAdded={() => void users.reload()} />
        {users.error ? <Notice tone="error">{users.error}</Notice>
          : <UserTable users={users.data ?? []} me={user.id} onChange={() => void users.reload()} />}
      </div>
    </>
  )
}
