import { Link } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function NotFoundPage() {
  return (
    <PageContainer className="max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-4xl">
            <HorrorEmoji name="ghost" label="Missing" className="text-3xl text-primary" />
            Nothing on this side.
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The corridor ends here. Whatever you were following did not use this door.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Return to the house</Link>
          </Button>
        </CardContent>
      </Card>
    </PageContainer>
  )
}
