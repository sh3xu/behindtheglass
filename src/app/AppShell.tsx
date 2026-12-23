import { Outlet } from 'react-router-dom'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { SkipLink } from '@/components/layout/SkipLink'
import { HauntOverlay } from '@/haunt/HauntOverlay'
import { GhostTrailCanvas } from '@/scene/GhostTrailCanvas'
import { SceneCanvas } from '@/scene/SceneCanvas'
import { SmokeVeil } from '@/scene/SmokeVeil'

export function AppShell() {
  return (
    <div className="relative flex min-h-svh flex-col text-foreground">
      <SkipLink />
      <SceneCanvas />
      <SmokeVeil />
      <div className="relative z-10 flex min-h-svh flex-col">
        <SiteHeader />
        <main id="content" className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      <GhostTrailCanvas />
      <HauntOverlay />
    </div>
  )
}
