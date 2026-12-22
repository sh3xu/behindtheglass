import { useCallback } from 'react'
import { useHauntContext } from '@/haunt/context'
import type {
  HauntBindings,
  HauntClickBindings,
  HauntEventName,
  HauntPayloadMap,
} from '@/haunt/types'

export function useHaunt() {
  const { trigger, soundEnabled, setSoundEnabled } = useHauntContext()

  const onHover = useCallback(
    <K extends HauntEventName>(
      name: K,
      payload?: HauntPayloadMap[K],
    ): HauntBindings => ({
      onMouseEnter: () => {
        trigger(name, payload)
      },
      onFocus: () => {
        trigger(name, payload)
      },
    }),
    [trigger],
  )

  const onClick = useCallback(
    <K extends HauntEventName>(
      name: K,
      payload?: HauntPayloadMap[K],
    ): HauntClickBindings => ({
      onClick: () => {
        trigger(name, payload)
      },
    }),
    [trigger],
  )

  return {
    trigger,
    onHover,
    onClick,
    soundEnabled,
    setSoundEnabled,
  }
}
