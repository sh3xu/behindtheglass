import { Volume2Icon, VolumeXIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHaunt } from '@/haunt/useHaunt'

export function SoundToggle() {
  const { soundEnabled, setSoundEnabled } = useHaunt()

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={soundEnabled}
      onClick={() => {
        setSoundEnabled(!soundEnabled)
      }}
    >
      {soundEnabled ? <Volume2Icon /> : <VolumeXIcon />}
      Sound {soundEnabled ? 'on' : 'off'}
    </Button>
  )
}
