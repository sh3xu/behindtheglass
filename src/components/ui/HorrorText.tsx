import { HorrorEmoji } from '@/components/ui/HorrorEmoji'
import { HORROR_EMOJI, splitHorrorText } from '@/content/horrorEmoji'
import { cn } from '@/lib/utils'

type HorrorTextProps = {
  text: string
  className?: string
  emojiClassName?: string
}

export function HorrorText({ text, className, emojiClassName }: HorrorTextProps) {
  const parts = splitHorrorText(text)

  return (
    <span className={cn('inline', className)}>
      {parts.map((part, index) =>
        part.type === 'text' ? (
          <span key={`${part.value}-${index}`}>{part.value}</span>
        ) : (
          <HorrorEmoji
            key={`${part.source}-${index}`}
            name={part.name}
            label={HORROR_EMOJI[part.name].label}
            className={cn('mx-0.5 text-[1.15em]', emojiClassName)}
          />
        ),
      )}
    </span>
  )
}
