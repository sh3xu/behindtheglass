import { Link } from 'react-router-dom'
import { CorrespondenceForm } from '@/components/house/CorrespondenceForm'
import { HeroSection } from '@/components/house/HeroSection'
import { PageContainer } from '@/components/layout/PageContainer'
import { StoryGrid } from '@/components/stories/StoryGrid'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { stories } from '@/content/stories'
import { site } from '@/content/site'

export function HomePage() {
  const featured = stories[0]
  if (!featured) {
    return null
  }

  return (
    <PageContainer>
      <HeroSection />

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

      <CorrespondenceForm />
    </PageContainer>
  )
}
