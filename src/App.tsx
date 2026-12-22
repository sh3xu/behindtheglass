import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/app/AppShell'
import { HauntProvider } from '@/haunt/HauntProvider'
import { HomePage } from '@/pages/HomePage'
import { HousePage } from '@/pages/HousePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { StoriesPage } from '@/pages/StoriesPage'
import { StoryPage } from '@/pages/StoryPage'

export default function App() {
  return (
    <HauntProvider>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="stories" element={<StoriesPage />} />
          <Route path="stories/:slug" element={<StoryPage />} />
          <Route path="house" element={<HousePage />} />
          <Route path="work" element={<Navigate to="/stories" replace />} />
          <Route path="work/:slug" element={<Navigate to="/stories" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </HauntProvider>
  )
}
