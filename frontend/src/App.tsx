import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AuthProvider } from './components/layout/AuthProvider'
import { RequireAuth } from './components/layout/RequireAuth'
import { Notice } from './components/shared/Notice'
import { ThemeProvider } from './components/layout/ThemeProvider'

// One lazy chunk per page keeps the 3D hero out of every other page.
const page = (load: () => Promise<{ default: React.ComponentType }>) => {
  const Page = lazy(load)
  return <Suspense fallback={<Notice>Loading…</Notice>}><Page /></Suspense>
}

const router = createBrowserRouter([
  { path: '/login', element: page(() => import('./pages/LoginPage')) },
  {
    element: <AppShell />,
    children: [
      { path: '/', element: page(() => import('./pages/DiscoverPage')) },  // open to everyone
      {
        element: <RequireAuth />,  // everything else asks to sign in first
        children: [
          { path: '/connect', element: page(() => import('./pages/ConnectPage')) },
          { path: '/command', element: page(() => import('./pages/CommandPage')) },
          { path: '/investigation/:id?', element: page(() => import('./pages/InvestigationPage')) },
          { path: '/report/:id?', element: page(() => import('./pages/ReportPage')) },
          { path: '/fix/:id?', element: page(() => import('./pages/FixPage')) },
          { path: '/pipelines', element: page(() => import('./pages/PipelinesPage')) },
          { path: '/monitoring', element: page(() => import('./pages/MonitoringPage')) },
          { path: '/history', element: page(() => import('./pages/HistoryPage')) },
          { path: '/settings', element: page(() => import('./pages/SettingsPage')) },
          { path: '/users', element: page(() => import('./pages/UsersPage')) },
        ],
      },
      { path: '*', element: <Notice>Page not found.</Notice> },
    ],
  },
])

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ThemeProvider>
  )
}
