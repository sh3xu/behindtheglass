import {
  HAND_LEFT_ASPECT,
  HAND_RIGHT_ASPECT,
  HAND_TRAIL_MAX,
  HAND_TRAIL_MS,
  HAND_TRAIL_SPACING,
  MAX_DPR,
} from '@/scene/constants'
import { loadHandAssets } from '@/scene/assets'
import { clamp, damp, dampAngle } from '@/scene/math'
import type { HandAssets, HandPrint, HandSide } from '@/scene/types'

type GhostHand = {
  side: HandSide
  x: number
  y: number
  rotation: number
  visible: number
}

export class GhostTrailLayer {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private assets: HandAssets | null = null
  private prints: HandPrint[] = []
  private width = 1
  private height = 1
  private dpr = 1
  private raf = 0
  private lastTime = 0
  private running = false
  private disposed = false
  private pressed = false
  private pointerX = 0
  private pointerY = 0
  private lastTrailX = 0
  private lastTrailY = 0
  private reducedMotion = false
  private readonly hand: GhostHand = {
    side: 'right',
    x: 0,
    y: 0,
    rotation: 0,
    visible: 0,
  }

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Ghost trail canvas is unavailable.')
    }

    this.canvas = canvas
    this.ctx = ctx
  }

  async start(): Promise<void> {
    this.resize()
    this.assets = await loadHandAssets()
    if (this.disposed) {
      return
    }

    window.addEventListener('pointerdown', this.handleDown)
    window.addEventListener('pointermove', this.handleMove, { passive: true })
    window.addEventListener('pointerup', this.handleUp)
    window.addEventListener('pointercancel', this.handleUp)
    window.addEventListener('resize', this.resize)
    this.running = true
    this.lastTime = performance.now()
    this.raf = requestAnimationFrame(this.tick)
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced
  }

  dispose(): void {
    this.disposed = true
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener('pointerdown', this.handleDown)
    window.removeEventListener('pointermove', this.handleMove)
    window.removeEventListener('pointerup', this.handleUp)
    window.removeEventListener('pointercancel', this.handleUp)
    window.removeEventListener('resize', this.resize)
  }

  private readonly resize = (): void => {
    this.width = Math.max(1, window.innerWidth)
    this.height = Math.max(1, window.innerHeight)
    this.dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    this.canvas.width = Math.floor(this.width * this.dpr)
    this.canvas.height = Math.floor(this.height * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  private readonly handleDown = (event: PointerEvent): void => {
    this.pressed = true
    this.pointerX = event.clientX
    this.pointerY = event.clientY
    this.hand.side = event.clientX < this.width * 0.5 ? 'left' : 'right'
    this.hand.x = event.clientX
    this.hand.y = event.clientY
    this.lastTrailX = event.clientX
    this.lastTrailY = event.clientY
    this.stamp(performance.now(), HAND_TRAIL_MS * 1.6)
  }

  private readonly handleMove = (event: PointerEvent): void => {
    this.pointerX = event.clientX
    this.pointerY = event.clientY
    if (!this.pressed) {
      return
    }

    this.hand.side = event.clientX < this.width * 0.5 ? 'left' : 'right'
    const distance = Math.hypot(event.clientX - this.lastTrailX, event.clientY - this.lastTrailY)
    const spacing = this.reducedMotion ? HAND_TRAIL_SPACING * 1.8 : HAND_TRAIL_SPACING
    if (distance >= spacing) {
      this.stamp(performance.now(), HAND_TRAIL_MS)
      this.lastTrailX = event.clientX
      this.lastTrailY = event.clientY
    }
  }

  private readonly handleUp = (): void => {
    this.pressed = false
  }

  private stamp(now: number, lifetimeMs: number): void {
    this.prints.push({
      side: this.hand.side,
      x: this.pointerX,
      y: this.pointerY,
      rotation: this.hand.rotation,
      fingerCrop: 0.2,
      bornAt: now,
      lifetimeMs,
    })

    if (this.prints.length > HAND_TRAIL_MAX) {
      this.prints.splice(0, this.prints.length - HAND_TRAIL_MAX)
    }
  }

  private readonly tick = (now: number): void => {
    if (!this.running || this.disposed) {
      return
    }

    const dt = Math.min(0.033, (now - this.lastTime) / 1000)
    this.lastTime = now
    this.update(dt)
    this.draw(now)
    this.raf = requestAnimationFrame(this.tick)
  }

  private update(dt: number): void {
    const follow = this.reducedMotion ? 0.05 : 0.12
    this.hand.x = damp(this.hand.x, this.pointerX, follow, dt)
    this.hand.y = damp(this.hand.y, this.pointerY, follow, dt)
    const targetRotation = clamp((this.pointerX - this.hand.x) * 0.004, -0.35, 0.35)
    this.hand.rotation = dampAngle(this.hand.rotation, targetRotation, 0.16, dt)
    this.hand.visible = damp(this.hand.visible, this.pressed ? 1 : 0, this.pressed ? 0.08 : 0.28, dt)
    this.prints = this.prints.filter((print) => performance.now() - print.bornAt < print.lifetimeMs)
  }

  private draw(now: number): void {
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.ctx.clearRect(0, 0, this.width, this.height)
    if (!this.assets) {
      return
    }

    for (const print of this.prints) {
      const age = (now - print.bornAt) / print.lifetimeMs
      const alpha = 0.52 * (1 - clamp(age, 0, 1))
      this.drawHand(print.side, print.x, print.y, print.rotation, alpha, true)
    }

    if (this.hand.visible > 0.02) {
      this.drawHand(
        this.hand.side,
        this.hand.x,
        this.hand.y,
        this.hand.rotation,
        0.72 * this.hand.visible,
        false,
      )
    }
  }

  private drawHand(
    side: HandSide,
    x: number,
    y: number,
    rotation: number,
    alpha: number,
    blurred: boolean,
  ): void {
    if (!this.assets) {
      return
    }

    const image = blurred
      ? side === 'left'
        ? this.assets.handLeftBlur
        : this.assets.handRightBlur
      : side === 'left'
        ? this.assets.handLeft
        : this.assets.handRight
    const height = clamp(Math.min(this.width, this.height) * 0.2, 92, 176)
    const width = height * (side === 'left' ? HAND_LEFT_ASPECT : HAND_RIGHT_ASPECT)

    this.ctx.save()
    this.ctx.translate(x, y)
    this.ctx.rotate(rotation)
    this.ctx.globalAlpha = alpha
    this.ctx.drawImage(image, -width * 0.5, -height * 0.58, width, height)
    this.ctx.restore()
  }
}
