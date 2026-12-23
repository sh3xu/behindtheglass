import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useHauntContext } from '@/haunt/context'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { SceneEngine } from '@/scene/engine/SceneEngine'
import { clamp, smoothstep } from '@/scene/math'

function heroOffset(): { x: number; y: number } {
  const hero = document.querySelector<HTMLElement>('[data-scene-hero]')
  if (!hero) {
    return { x: 0, y: 0 }
  }

  const width = window.innerWidth
  const height = window.innerHeight
  const distance = Math.max(hero.offsetHeight * 0.72, 280)
  const progress = smoothstep(0, 1, clamp(window.scrollY / distance, 0, 1))
  const remaining = 1 - progress
  const wide = width >= 768
  const x = width * (wide ? 0.26 : 0.18) * remaining
  const y = (wide ? 0 : height * 0.18) * remaining

  return { x, y }
}

export function SceneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<SceneEngine | null>(null)
  const reducedMotion = usePrefersReducedMotion()
  const { subscribe } = useHauntContext()
  const { pathname } = useLocation()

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

  useEffect(() => {
    const sync = () => {
      const offset = heroOffset()
      engineRef.current?.setSceneOffset(offset.x, offset.y)
    }

    sync()
    const frame = requestAnimationFrame(sync)
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [pathname])

  return (
    <canvas
      ref={canvasRef}
          className="scene-canvas pointer-events-none fixed inset-0 z-0 h-svh w-screen"
      aria-hidden="true"
    />
  )
}
