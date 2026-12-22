import { HORROR_EMOJI, type HorrorEmojiName } from '@/content/horrorEmoji'
import { cn } from '@/lib/utils'

type HorrorEmojiProps = {
  name: HorrorEmojiName
  label?: string
  className?: string
}

export function HorrorEmoji({ name, label, className }: HorrorEmojiProps) {
  const emoji = HORROR_EMOJI[name]

  return (
    <span
      className={cn('font-emoji inline-block align-middle leading-none', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {emoji.glyph}
    </span>
  )
}
