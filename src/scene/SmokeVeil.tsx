import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { clamp, damp, smoothstep } from '@/scene/math'
import { SmokeField } from '@/scene/smoke/smokeField'

function nightTarget(): number {
  const height = window.innerHeight
  const hero = document.querySelector<HTMLElement>('[data-scene-hero]')
  if (hero) {
    const bottom = hero.getBoundingClientRect().bottom
    if (window.scrollY <= 0) {
      return 0
    }
    const start = height * 0.92
    const end = height * 0.2
    return smoothstep(0, 1, clamp((start - bottom) / (start - end), 0, 1))
  }

  return smoothstep(0, 1, clamp(window.scrollY / (height * 0.7), 0, 1))
}

function paintTheme(night: number): void {
  const root = document.documentElement
  const theme = smoothstep(0.28, 0.82, night)
  root.style.setProperty('--night', theme.toFixed(4))
  root.classList.toggle('dark', theme > 0.5)
}

export function SmokeVeil() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const { pathname } = useLocation()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }

    const field = new SmokeField(canvas)
    let night = nightTarget()
    let frame = 0
    let last = performance.now()
    paintTheme(night)
    field.draw(night, last, reducedMotion)

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const target = nightTarget()
      night = reducedMotion ? target : damp(night, target, 0.16, dt)
      if (Math.abs(night - target) < 0.002) {
        night = target
      }
      paintTheme(night)
      field.draw(night, now, reducedMotion)
      const moving = night !== target || (night > 0.001 && !reducedMotion)
      frame = moving ? requestAnimationFrame(tick) : 0
    }

    const wake = () => {
      if (frame) {
        return
      }
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const onResize = () => {
      field.resize()
      field.draw(night, performance.now(), reducedMotion)
      wake()
    }

    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', onResize)
    wake()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', onResize)
      document.documentElement.style.setProperty('--night', '0')
      document.documentElement.classList.remove('dark')
    }
  }, [pathname, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1] h-svh w-screen"
      aria-hidden="true"
    />
  )
}
