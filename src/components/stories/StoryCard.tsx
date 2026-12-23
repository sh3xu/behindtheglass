import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { Story } from '@/content/stories'
import { useHaunt } from '@/haunt/useHaunt'

type StoryCardProps = {
  story: Story
  featured?: boolean
}

export function StoryCard({ story, featured = false }: StoryCardProps) {
  const haunt = useHaunt()

  return (
    <Card
      className="flex h-full flex-col transition-transform duration-300 hover:-translate-y-0.5"
      {...haunt.onHover('whisper', { text: `${story.title} is still warm.` })}
    >
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <Badge variant="outline" className="capitalize">
            {story.category}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {story.year} · {story.minutes} min
          </span>
        </div>
        <CardTitle className={featured ? 'text-3xl' : undefined}>{story.title}</CardTitle>
        <CardDescription>{story.summary}</CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto">
        <Button asChild variant={featured ? 'default' : 'outline'} size="sm">
          <Link to={`/stories/${story.slug}`}>Read the tale</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
