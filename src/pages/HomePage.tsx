import { Link } from 'react-router-dom'
import { CorrespondenceForm } from '@/components/house/CorrespondenceForm'
import { HouseRules } from '@/components/house/HouseRules'
import { WarningBanner } from '@/components/house/WarningBanner'
import { PageContainer } from '@/components/layout/PageContainer'
import { StoryGrid } from '@/components/stories/StoryGrid'
import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { HorrorText } from '@/components/ui/HorrorText'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { stories } from '@/content/stories'
import { site } from '@/content/site'
import { useHaunt } from '@/haunt/useHaunt'

export function HomePage() {
  const haunt = useHaunt()
  const featured = stories[0]
  if (!featured) {
    return null
  }

  return (
    <PageContainer>
      <WarningBanner />

      <Card>
        <CardContent className="p-6 sm:p-8">
          <Badge variant="outline" className="uppercase tracking-[0.22em]">
            Weird fiction archive
          </Badge>
          <h1
            className="mt-4 font-serif text-5xl leading-none text-foreground sm:text-6xl"
            {...haunt.onHover('whisper', { text: 'It has been waiting behind the glass.' })}
          >
            <span className="inline-flex items-center gap-3">
              <HorrorEmoji name="house" className="text-4xl text-foreground sm:text-5xl" />
              {site.title}
            </span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            <HorrorText text={site.tagline} />
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/stories">Enter the archive</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              {...haunt.onClick('knock', { count: 3 })}
            >
              Knock
            </Button>
            <Button
              type="button"
              variant="secondary"
              {...haunt.onClick('blackout', { durationMs: 1600 })}
            >
              Dim the room
            </Button>
          </div>
        </CardContent>
      </Card>

      <section aria-labelledby="featured-reading" className="grid gap-5">
        <Card>
          <CardContent className="flex items-end justify-between gap-4 p-5">
            <h2 id="featured-reading" className="font-serif text-3xl text-foreground">
              {site.featuredHeading}
            </h2>
            <Button asChild variant="link">
              <Link to={`/stories/${featured.slug}`}>Open {featured.title}</Link>
            </Button>
          </CardContent>
        </Card>
        <StoryGrid stories={stories.slice(0, 3)} />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <HouseRules />
        <CorrespondenceForm />
      </section>
    </PageContainer>
  )
}
