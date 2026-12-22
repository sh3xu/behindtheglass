import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { HorrorText } from '@/components/ui/HorrorText'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
  const [opened, setOpened] = useState(false)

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
            <Badge variant="warning">
              <HorrorText text={story.warning} />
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
          {opened ? (
            <div className={cn(liquidGlassInset, 'grid gap-4 p-5 text-base leading-7 text-foreground')}>
              {story.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <div className={cn(liquidGlassInset, 'border-dashed p-5')}>
              <p className="text-sm text-muted-foreground">
                This tale is sealed. Opening it is a kind of invitation.
              </p>
              <Button
                className="mt-4"
                onClick={() => {
                  setOpened(true)
                  haunt.trigger('lunge', { intensity: 0.6 })
                }}
              >
                Break the seal
              </Button>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/stories">Back to the archive</Link>
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="secondary"
                  onClick={() => {
                    haunt.trigger('whisper', { text: 'You should not have asked for the notes.' })
                  }}
                >
                  Curator note
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Curator note</DialogTitle>
                  <DialogDescription>
                    {story.title} was copied from a pane that fogged whenever the room went quiet.
                    If the last paragraph feels longer than it was, stop reading and turn on another
                    lamp.
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
