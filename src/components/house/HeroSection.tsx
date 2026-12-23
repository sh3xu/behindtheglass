import { Link } from 'react-router-dom'
import { HorrorText } from '@/components/ui/HorrorText'
import { Button } from '@/components/ui/button'
import { site } from '@/content/site'
import { useHaunt } from '@/haunt/useHaunt'

export function HeroSection() {
  const haunt = useHaunt()

  return (
    <section
      data-scene-hero
      className="flex min-h-[calc(100svh-6.5rem)] items-start pt-10 md:items-center md:pt-0"
    >
      <div className="flex w-full max-w-xl flex-col items-start md:max-w-[44%]">
        <p className="flex items-center gap-3 text-sm tracking-[0.28em] text-foreground/75 uppercase">
          <span aria-hidden="true" className="h-px w-10 bg-foreground/45" />
          Weird fiction archive
        </p>
        <h1
          className="mt-5 text-6xl leading-[0.95] text-foreground sm:text-7xl lg:text-8xl"
          {...haunt.onHover('whisper', { text: 'It has been waiting behind the glass.' })}
        >
          {site.title}
        </h1>
        <p className="mt-6 max-w-md text-xl leading-relaxed text-foreground/80 sm:text-2xl">
          <HorrorText text={site.tagline} />
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link to="/stories">Enter the archive</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/house">The house</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
