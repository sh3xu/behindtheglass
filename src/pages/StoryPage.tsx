import { Link, useParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { Badge } from '@/components/ui/badge'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { getStory } from '@/content/stories'
import { liquidGlassInset } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'
import { useHaunt } from '@/haunt/useHaunt'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function StoryPage() {
  const { slug } = useParams()
  const haunt = useHaunt()
  const story = slug ? getStory(slug) : undefined

  if (!story) {
    return <NotFoundPage />
  }

  return (
    <PageContainer className="max-w-3xl">
      <Breadcrumb className="liquid-glass-chip inline-flex px-4 py-2">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/">Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/stories">Stories</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{story.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <Card>
        <CardHeader className="gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {story.category}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {story.year} · {story.minutes} min
            </span>
          </div>
          <CardTitle
            className="text-4xl sm:text-5xl"
            {...haunt.onHover('lean-in', { intensity: 0.8 })}
          >
            {story.title}
          </CardTitle>
          <p className="text-lg text-muted-foreground">{story.summary}</p>
        </CardHeader>
        <CardContent className="grid gap-5">
          <Separator />
          <div className={cn(liquidGlassInset, 'grid gap-4 p-5 text-base leading-7 text-foreground')}>
            {story.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/stories">Back to the archive</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
