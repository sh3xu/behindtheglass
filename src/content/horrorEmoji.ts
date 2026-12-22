export const HORROR_EMOJI = {
  bat: { glyph: '3', label: 'Bat' },
  hangingBat: { glyph: 'A', label: 'Hanging bat' },
  candle: { glyph: 'D', label: 'Candle' },
  creature: { glyph: 'F', label: 'Creature' },
  house: { glyph: 'G', label: 'Haunted house' },
  skull: { glyph: 'H', label: 'Skull' },
  omen: { glyph: 'I', label: 'Omen' },
  ghost: { glyph: 'J', label: 'Ghost' },
  vampire: { glyph: 'K', label: 'Vampire' },
  scream: { glyph: 'L', label: 'Scream' },
  mask: { glyph: 'M', label: 'Mask' },
  shroud: { glyph: 'N', label: 'Shroud' },
  figure: { glyph: 'O', label: 'Figure' },
  portrait: { glyph: 'P', label: 'Portrait' },
  corpse: { glyph: 'Q', label: 'Corpse' },
  hunched: { glyph: 'R', label: 'Hunched figure' },
  horde: { glyph: 'S', label: 'Horde' },
  raven: { glyph: 'T', label: 'Raven' },
  demon: { glyph: 'U', label: 'Demon' },
  spirits: { glyph: 'V', label: 'Spirits' },
  haunt: { glyph: 'W', label: 'Haunt' },
} as const

export type HorrorEmojiName = keyof typeof HORROR_EMOJI

const UNICODE_EMOJI: Record<string, HorrorEmojiName> = {
  '🦇': 'bat',
  '💀': 'skull',
  '☠': 'skull',
  '☠️': 'skull',
  '👻': 'ghost',
  '🎃': 'omen',
  '🧛': 'vampire',
  '🧛‍♂️': 'vampire',
  '🧛‍♀️': 'vampire',
  '🧟': 'creature',
  '🧟‍♂️': 'creature',
  '🧟‍♀️': 'creature',
  '😈': 'demon',
  '👿': 'demon',
  '😱': 'scream',
  '😨': 'scream',
  '🕯': 'candle',
  '🕯️': 'candle',
  '🏚': 'house',
  '🏚️': 'house',
  '🏰': 'house',
  '🐦‍⬛': 'raven',
  '🦅': 'raven',
  '🕷': 'horde',
  '🕷️': 'horde',
  '🕸': 'haunt',
  '🕸️': 'haunt',
  '⚰': 'shroud',
  '⚰️': 'shroud',
  '🪦': 'corpse',
  '👁': 'omen',
  '👁️': 'omen',
  '🫀': 'omen',
  '🩸': 'omen',
  '🔪': 'scream',
  '⚠': 'omen',
  '⚠️': 'omen',
  '🌙': 'omen',
  '🌚': 'omen',
  '🪟': 'portrait',
  '👤': 'figure',
  '👥': 'spirits',
  '🖤': 'skull',
}

const EMOJI_PATTERN =
  /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu

export type HorrorTextPart =
  | { type: 'text'; value: string }
  | { type: 'emoji'; name: HorrorEmojiName; source: string }

function normalizeEmoji(value: string): string {
  return value.replace(/\uFE0F/g, '')
}

export function resolveHorrorEmoji(sequence: string): HorrorEmojiName {
  return (
    UNICODE_EMOJI[sequence] ??
    UNICODE_EMOJI[normalizeEmoji(sequence)] ??
    'skull'
  )
}

export function splitHorrorText(text: string): HorrorTextPart[] {
  const parts: HorrorTextPart[] = []
  let lastIndex = 0

  for (const match of text.matchAll(EMOJI_PATTERN)) {
    const index = match.index ?? 0
    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) })
    }

    const source = match[0]
    parts.push({
      type: 'emoji',
      name: resolveHorrorEmoji(source),
      source,
    })
    lastIndex = index + source.length
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) })
  }

  return parts
}
