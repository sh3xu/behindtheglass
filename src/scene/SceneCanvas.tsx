import { useEffect, useRef } from 'react'
import { useHauntContext } from '@/haunt/context'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { SceneEngine } from '@/scene/engine/SceneEngine'

export function SceneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<SceneEngine | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const { subscribe } = useHauntContext()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const engine = new SceneEngine(canvas)
    engineRef.current = engine
    void engine.start()

    return () => {
      engine.dispose()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

  useEffect(() => {
    return subscribe((event) => {
      engineRef.current?.handleHaunt(event)
    })
  }, [subscribe])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-svh w-screen"
      aria-hidden="true"
    />
  )
}
