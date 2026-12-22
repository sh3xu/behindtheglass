import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export function WarningBanner() {
  return (
    <Alert variant="warning">
      <AlertTitle className="flex items-center gap-2">
        <HorrorEmoji name="omen" label="Warning" className="text-lg text-foreground" />
        The archive is not fully catalogued
      </AlertTitle>
      <AlertDescription>
        Some tales continue after the last page. Click the glass to leave a print. Drag to see
        what follows your hand.
      </AlertDescription>
    </Alert>
  )
}
