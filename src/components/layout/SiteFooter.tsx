import { Link } from 'react-router-dom'
import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { Separator } from '@/components/ui/separator'
import { site } from '@/content/site'
import { liquidGlass, liquidGlassChip } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'

export function SiteFooter() {
  return (
    <footer className="mt-auto px-4 pb-4 sm:px-6">
      <div className={cn(liquidGlass, 'mx-auto flex w-full max-w-6xl flex-col gap-4 px-5 py-8 sm:px-8')}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-2 font-serif text-xl">
              <HorrorEmoji name="skull" className="text-lg text-foreground" />
              {site.title}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{site.tagline}</p>
          </div>
          <div className="flex gap-2 text-sm text-foreground">
            <Link to="/stories" className={cn(liquidGlassChip, 'px-4 py-2 hover:bg-white/30')}>
              Archive
            </Link>
            <Link to="/house" className={cn(liquidGlassChip, 'px-4 py-2 hover:bg-white/30')}>
              House notes
            </Link>
          </div>
        </div>
        <Separator />
        <p className="text-xs tracking-wide text-muted-foreground uppercase">
          Click the glass. Drag if you must. The prints fade. The attention does not.
        </p>
      </div>
    </footer>
  )
}
