export const HAUNT_EVENT_NAMES = [
  'lean-in',
  'whisper',
  'knock',
  'blackout',
  'lunge',
] as const

export type HauntEventName = (typeof HAUNT_EVENT_NAMES)[number]

export type HauntPayloadMap = {
  'lean-in': {
    intensity?: number
  }
  whisper: {
    text: string
  }
  knock: {
    count?: number
  }
  blackout: {
    durationMs?: number
  }
  lunge: {
    intensity?: number
  }
}

export type HauntDispatch = {
  [K in HauntEventName]: {
    name: K
    payload: HauntPayloadMap[K]
  }
}[HauntEventName]

export type HauntListener = (event: HauntDispatch) => void

export type HauntBindings = {
  onMouseEnter: () => void
  onFocus: () => void
}

export type HauntClickBindings = {
  onClick: () => void
}
