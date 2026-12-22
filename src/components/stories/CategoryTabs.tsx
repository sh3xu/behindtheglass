import { StoryGrid } from '@/components/stories/StoryGrid'
import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { HorrorEmojiName } from '@/content/horrorEmoji'
import { storiesByCategory, storyCategories, type StoryCategory } from '@/content/stories'

const CATEGORY_EMOJI: Record<'all' | StoryCategory, HorrorEmojiName> = {
  all: 'haunt',
  folklore: 'candle',
  house: 'house',
  unfinished: 'skull',
}

export function CategoryTabs() {
  return (
    <Tabs defaultValue="all">
      <TabsList className="h-auto w-full flex-wrap justify-start sm:w-fit">
        {storyCategories.map((category) => (
          <TabsTrigger key={category.id} value={category.id} className="gap-2">
            <HorrorEmoji name={CATEGORY_EMOJI[category.id]} className="text-base" />
            {category.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {storyCategories.map((category) => (
        <TabsContent key={category.id} value={category.id}>
          <StoryGrid stories={storiesByCategory(category.id as 'all' | StoryCategory)} />
        </TabsContent>
      ))}
    </Tabs>
  )
}
