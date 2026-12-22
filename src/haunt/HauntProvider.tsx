import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { HauntAudio } from '@/haunt/audio'
import { HauntContext, type HauntContextValue } from '@/haunt/context'
import { HauntRegistry } from '@/haunt/registry'
import type {
  HauntDispatch,
  HauntEventName,
  HauntListener,
  HauntPayloadMap,
} from '@/haunt/types'

type HauntProviderProps = {
  children: ReactNode
}

export function HauntProvider({ children }: HauntProviderProps) {
  const registryRef = useRef(new HauntRegistry())
  const audioRef = useRef(new HauntAudio())
  const [soundEnabled, setSoundEnabledState] = useState(false)
  const [whisper, setWhisper] = useState<string | null>(null)
  const [blackout, setBlackout] = useState(false)
  const whisperTimer = useRef<number>(0)
  const blackoutTimer = useRef<number>(0)

  const setSoundEnabled = useCallback((enabled: boolean) => {
    audioRef.current.setEnabled(enabled)
    setSoundEnabledState(enabled)
  }, [])

  const trigger = useCallback(
    <K extends HauntEventName>(name: K, payload?: HauntPayloadMap[K]) => {
      registryRef.current.trigger(name, payload)
    },
    [],
  )

  const subscribe = useCallback((listener: HauntListener) => {
    return registryRef.current.subscribe(listener)
  }, [])

  useEffect(() => {
    const registry = registryRef.current
    const audio = audioRef.current

    const unsubscribe = registry.subscribe((event: HauntDispatch) => {
      if (event.name === 'whisper') {
        setWhisper(event.payload.text)
        window.clearTimeout(whisperTimer.current)
        whisperTimer.current = window.setTimeout(() => {
          setWhisper(null)
        }, 3200)
        audio.playWhisper()
      }

      if (event.name === 'knock') {
        audio.playKnock(event.payload.count)
      }

      if (event.name === 'lunge') {
        audio.playLunge()
      }

      if (event.name === 'blackout') {
        const duration = event.payload.durationMs ?? 1600
        setBlackout(true)
        window.clearTimeout(blackoutTimer.current)
        blackoutTimer.current = window.setTimeout(() => {
          setBlackout(false)
        }, duration)
      }
    })

    return () => {
      unsubscribe()
      window.clearTimeout(whisperTimer.current)
      window.clearTimeout(blackoutTimer.current)
      registry.clear()
      audio.dispose()
    }
  }, [])

  const value = useMemo<HauntContextValue>(
    () => ({
      trigger,
      subscribe,
      soundEnabled,
      setSoundEnabled,
      whisper,
      blackout,
    }),
    [blackout, setSoundEnabled, soundEnabled, subscribe, trigger, whisper],
  )

  return <HauntContext.Provider value={value}>{children}</HauntContext.Provider>
}
