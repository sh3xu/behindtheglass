import { StoryCard } from '@/components/stories/StoryCard'
import type { Story } from '@/content/stories'

type StoryGridProps = {
  stories: readonly Story[]
}

export function StoryGrid({ stories }: StoryGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {stories.map((story, index) => (
        <StoryCard key={story.slug} story={story} featured={index === 0} />
      ))}
    </div>
  )
}
