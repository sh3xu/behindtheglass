import { MenuIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { SoundToggle } from '@/components/ui/SoundToggle'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { navItems, site } from '@/content/site'
import { useHaunt } from '@/haunt/useHaunt'
import { liquidGlassChip } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const haunt = useHaunt()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <Link
          to="/"
          className={cn(
            liquidGlassChip,
            'inline-flex items-center gap-2 px-4 py-2 font-serif text-2xl tracking-wide text-foreground',
          )}
          {...haunt.onHover('whisper', { text: 'You were not supposed to come this close.' })}
        >
          <HorrorEmoji name="bat" className="text-xl text-foreground" />
          {site.title}
        </Link>
        <div className="hidden items-center gap-2 md:flex">
          <nav aria-label="Primary" className="flex items-center gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    liquidGlassChip,
                    'px-4 py-2 text-sm text-foreground transition-colors hover:text-foreground',
                    isActive &&
                      'bg-white/35 text-foreground shadow-[inset_0_1px_0_rgb(255_255_255_/_0.75)]',
                  )
                }
                {...(item.to === '/stories' ? haunt.onHover('lean-in') : {})}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <SoundToggle />
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <SoundToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open menu">
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>{site.title}</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="mt-4 flex flex-col gap-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => {
                      setOpen(false)
                    }}
                    className={({ isActive }) =>
                      cn(
                        liquidGlassChip,
                        'px-4 py-2.5 text-sm text-foreground',
                        isActive && 'bg-white/40',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
