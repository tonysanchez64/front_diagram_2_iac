import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { DashboardPage } from '@/pages/dashboard'
import { ProjectsPage } from '@/pages/projects'
import { ProjectDetailPage } from '@/pages/project-detail'
import { SettingsPage } from '@/pages/settings'
import { TargetsPage } from '@/pages/targets'

const DiagramPage = lazy(() =>
  import('@/pages/diagram-page').then((m) => ({ default: m.DiagramPage })),
)

function DiagramLoader() {
  return (
    <div className="h-screen flex items-center justify-center bg-surface">
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-text-muted">Loading editor...</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:projectId" element={<ProjectDetailPage />} />
          <Route path="targets" element={<TargetsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route
          path="projects/:projectId/diagram/:diagramId"
          element={
            <Suspense fallback={<DiagramLoader />}>
              <DiagramPage />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
