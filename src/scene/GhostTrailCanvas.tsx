import { useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { GhostTrailLayer } from '@/scene/engine/GhostTrailLayer'

export function GhostTrailCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const layerRef = useRef<GhostTrailLayer | null>(null)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const layer = new GhostTrailLayer(canvas)
    layerRef.current = layer
    void layer.start()

    return () => {
      layer.dispose()
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    layerRef.current?.setReducedMotion(reducedMotion)
  }, [reducedMotion])

  return (
    <canvas
      ref={canvasRef}
          className="ghost-trail pointer-events-none fixed inset-0 z-40 h-svh w-screen"
      aria-hidden="true"
    />
  )
}
