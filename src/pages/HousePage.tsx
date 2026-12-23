import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { houseNotes } from '@/content/house'
import { liquidGlassInset } from '@/lib/liquidGlass'

export function HousePage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="The house"
        title="Notes from the other side"
        description="A short record of the rooms behind the pane."
      />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Field notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-foreground">
          {houseNotes.map((note) => (
            <p key={note} className={`${liquidGlassInset} p-4`}>
              {note}
            </p>
          ))}
        </CardContent>
      </Card>
    </PageContainer>
  )
}
