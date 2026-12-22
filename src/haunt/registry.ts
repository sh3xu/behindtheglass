import type {
  HauntDispatch,
  HauntEventName,
  HauntListener,
  HauntPayloadMap,
} from '@/haunt/types'

const DEFAULT_PAYLOADS: HauntPayloadMap = {
  'lean-in': {},
  whisper: { text: 'Stay where I can see you.' },
  knock: { count: 3 },
  blackout: { durationMs: 1600 },
  lunge: {},
}

export class HauntRegistry {
  private readonly listeners = new Set<HauntListener>()

  subscribe(listener: HauntListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  trigger<K extends HauntEventName>(
    name: K,
    payload?: HauntPayloadMap[K],
  ): void {
    const event = {
      name,
      payload: { ...DEFAULT_PAYLOADS[name], ...payload },
    } as HauntDispatch

    for (const listener of this.listeners) {
      listener(event)
    }
  }

  clear(): void {
    this.listeners.clear()
  }
}
