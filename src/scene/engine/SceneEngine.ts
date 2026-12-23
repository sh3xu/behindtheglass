import { loadSceneAssets } from '@/scene/assets'
import { damp } from '@/scene/math'
import { MAX_DPR } from '@/scene/constants'
import { computeFigureLayout } from '@/scene/engine/figureLayout'
import { FigureLayer } from '@/scene/engine/layers/FigureLayer'
import { drawFrostedGlass, drawGlass } from '@/scene/engine/layers/GlassLayer'
import { GrainLayer } from '@/scene/engine/layers/GrainLayer'
import { HandsLayer } from '@/scene/engine/layers/HandsLayer'
import { PrintLayer } from '@/scene/engine/layers/PrintLayer'
import { PointerTracker } from '@/scene/engine/PointerTracker'
import { WaterSimulation } from '@/scene/engine/water/WaterSimulation'
import type { HandSide, SceneAssets, SceneSize } from '@/scene/types'
import type { HauntDispatch } from '@/haunt/types'

type Buffer = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
}

export class SceneEngine {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly grain = new GrainLayer()
  private readonly figure = new FigureLayer()
  private readonly prints = new PrintLayer()
  private readonly water = new WaterSimulation()
  private readonly pointer: PointerTracker
  private hands: HandsLayer
  private assets: SceneAssets | null = null
  private sceneBuffer: Buffer | null = null
  private frostBuffer: Buffer | null = null
  private size: SceneSize = { width: 1, height: 1, dpr: 1 }
  private raf = 0
  private running = false
  private lastTime = 0
  private reducedMotion = false
  private shake = 0
  private offsetX = 0
  private offsetY = 0
  private targetOffsetX = 0
  private targetOffsetY = 0
  private offsetReady = false
  private disposed = false
  private resizeObserver: ResizeObserver | null = null

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.')
    }

    this.canvas = canvas
    this.ctx = ctx
    this.hands = new HandsLayer(window.innerWidth, window.innerHeight)
    this.pointer = new PointerTracker({
      target: canvas,
      onPress: (side) => this.press(side),
      onDrag: (side) => this.drag(side),
      onRelease: () => this.prints.endTrail(),
      onActivity: () => undefined,
    })
  }

  async start(): Promise<void> {
    this.resize()
    this.drawGlassOnly()
    this.assets = await loadSceneAssets()
    if (this.disposed) {
      return
    }

    this.water.seed(this.size.width, this.size.height)
    this.pointer.attach()
    this.resizeObserver = new ResizeObserver(() => {
      this.resize()
    })
    this.resizeObserver.observe(this.canvas)
    document.addEventListener('visibilitychange', this.handleVisibility)
    this.running = true
    this.lastTime = performance.now()
    this.raf = requestAnimationFrame(this.tick)
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced
  }

  setSceneOffset(x: number, y: number): void {
    this.targetOffsetX = x
    this.targetOffsetY = y
    if (!this.offsetReady) {
      this.offsetReady = true
      this.applyOffset(x, y)
    }
  }

  private applyOffset(x: number, y: number): void {
    const dx = x - this.offsetX
    const dy = y - this.offsetY
    if (dx === 0 && dy === 0) {
      return
    }
    this.offsetX = x
    this.offsetY = y
    this.hands.shift(dx, dy)
    this.prints.shift(dx, dy)
    this.water.shift(dx, dy)
    this.pointer.setSideSplit(0.5 + x / this.size.width)
  }

  handleHaunt(event: HauntDispatch): void {
    if (event.name === 'lean-in') {
      this.figure.leanIn(event.payload.intensity)
    }
    if (event.name === 'lunge') {
      this.figure.lunge(event.payload.intensity)
    }
    if (event.name === 'knock') {
      this.shake = this.reducedMotion ? 0 : 1
    }
  }

  dispose(): void {
    this.disposed = true
    this.running = false
    cancelAnimationFrame(this.raf)
    this.pointer.dispose()
    this.water.dispose()
    this.resizeObserver?.disconnect()
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }

  private press(side: HandSide): void {
    const now = performance.now()
    this.hands.press(side, now)
    const hand = side === 'left' ? this.hands.left : this.hands.right
    this.prints.beginTrail(hand, now)
  }

  private drag(side: HandSide): void {
    const hand = side === 'left' ? this.hands.left : this.hands.right
    this.prints.trail(hand, performance.now())
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    const width = Math.max(1, Math.floor(rect.width))
    const height = Math.max(1, Math.floor(rect.height))
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    const prevWidth = this.size.width
    const prevHeight = this.size.height
    this.size = { width, height, dpr }
    this.water.resize(prevWidth, prevHeight, width, height, dpr)
    this.canvas.width = Math.floor(width * dpr)
    this.canvas.height = Math.floor(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.sceneBuffer = this.createBuffer(width, height, dpr)
    this.frostBuffer = this.createBuffer(width, height, dpr)
    this.grain.prepare(this.ctx)
    this.pointer.setSideSplit(0.5 + this.offsetX / width)
  }

  private createBuffer(width: number, height: number, dpr: number): Buffer {
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Offscreen canvas 2D context is unavailable.')
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return { canvas, ctx }
  }

  private readonly handleVisibility = (): void => {
    if (document.hidden) {
      this.running = false
      cancelAnimationFrame(this.raf)
      return
    }

    if (!this.disposed) {
      this.running = true
      this.lastTime = performance.now()
      this.raf = requestAnimationFrame(this.tick)
    }
  }

  private readonly tick = (now: number): void => {
    if (!this.running || this.disposed) {
      return
    }

    const dt = Math.min(0.033, (now - this.lastTime) / 1000)
    this.lastTime = now
    this.update(dt, now)
    this.draw(now)
    this.raf = requestAnimationFrame(this.tick)
  }

  private update(dt: number, now: number): void {
    const pointer = this.pointer.snapshot()
    const nextOffsetX = this.reducedMotion
      ? this.targetOffsetX
      : damp(this.offsetX, this.targetOffsetX, 0.16, dt)
    const nextOffsetY = this.reducedMotion
      ? this.targetOffsetY
      : damp(this.offsetY, this.targetOffsetY, 0.16, dt)
    this.applyOffset(nextOffsetX, nextOffsetY)
    this.figure.update(dt, now, pointer.lastActiveAt, this.reducedMotion)
    if (this.assets) {
      const layout = computeFigureLayout(
        this.figure.state,
        this.assets.body,
        this.size.width,
        this.size.height,
        this.offsetX,
        this.offsetY,
      )
      this.hands.update(
        dt,
        now,
        pointer,
        layout,
        this.size.width,
        this.size.height,
        this.reducedMotion,
      )
    }
    this.prints.update(now)
    this.water.update(
      dt,
      this.size.width,
      this.size.height,
      [this.hands.left, this.hands.right],
      this.reducedMotion,
    )
    this.shake = Math.max(0, this.shake - dt * 1.8)
  }

  private drawGlassOnly(): void {
    const { width, height, dpr } = this.size
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawGlass(this.ctx, width, height)
    this.grain.draw(this.ctx, width, height)
  }

  private draw(now: number): void {
    if (!this.assets || !this.sceneBuffer || !this.frostBuffer) {
      this.drawGlassOnly()
      return
    }

    const { width, height, dpr } = this.size
    const sceneCtx = this.sceneBuffer.ctx
    sceneCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sceneCtx.clearRect(0, 0, width, height)
    drawGlass(sceneCtx, width, height)
    this.figure.draw(sceneCtx, this.assets, width, height, this.offsetX, this.offsetY)
    this.hands.draw(sceneCtx, this.assets, width, height)

    const frostCtx = this.frostBuffer.ctx
    frostCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    frostCtx.clearRect(0, 0, width, height)
    frostCtx.drawImage(this.sceneBuffer.canvas, 0, 0, width, height)
    drawFrostedGlass(frostCtx, this.sceneBuffer.canvas, width, height)

    const shakeX = this.shake > 0 ? Math.sin(now * 0.05) * this.shake * 7 : 0
    const shakeY = this.shake > 0 ? Math.cos(now * 0.07) * this.shake * 4 : 0

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.ctx.clearRect(0, 0, width, height)
    this.ctx.save()
    this.ctx.translate(shakeX, shakeY)
    this.water.draw(this.ctx, this.frostBuffer.canvas, width, height, dpr)
    this.grain.draw(this.ctx, width, height)
    this.prints.draw(this.ctx, this.assets, this.hands, width, height, now)
    this.ctx.restore()
  }
}
