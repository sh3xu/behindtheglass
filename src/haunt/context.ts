import { createContext, useContext } from 'react'
import type { HauntEventName, HauntListener, HauntPayloadMap } from '@/haunt/types'

export type HauntContextValue = {
  trigger: <K extends HauntEventName>(name: K, payload?: HauntPayloadMap[K]) => void
  subscribe: (listener: HauntListener) => () => void
  soundEnabled: boolean
  setSoundEnabled: (enabled: boolean) => void
  whisper: string | null
  blackout: boolean
}

export const HauntContext = createContext<HauntContextValue | null>(null)

export function useHauntContext(): HauntContextValue {
  const context = useContext(HauntContext)
  if (!context) {
    throw new Error('useHaunt must be used within HauntProvider.')
  }
  return context
}
