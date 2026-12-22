import { WarningBanner } from '@/components/house/WarningBanner'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { CategoryTabs } from '@/components/stories/CategoryTabs'
import { site } from '@/content/site'

export function StoriesPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Archive"
        title={site.storiesHeading}
        description="Folklore, house notes, and unfinished accounts. Choose a shelf, then keep a lamp nearby."
      />
      <WarningBanner />
      <CategoryTabs />
    </PageContainer>
  )
}
