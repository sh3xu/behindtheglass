import {
  FIGURE_BODY_HEIGHT_RATIO,
  FIGURE_MAX_WIDTH_RATIO,
  HAND_LEFT_HEIGHT_RATIO,
  HAND_RIGHT_HEIGHT_RATIO,
  HAND_WIPE_LEFT_RATIO,
  HAND_WIPE_RIGHT_RATIO,
  SCENE_RAIN_REFERENCE,
} from '@/scene/constants'
import { chance, clamp, rand } from '@/scene/math'
import { createDropAtlas, type DropAtlas } from '@/scene/engine/water/DropAtlas'
import { DEFAULT_RAIN_OPTIONS } from '@/scene/engine/water/options'
import type { Drop, RainOptions } from '@/scene/engine/water/types'
import type { HandState } from '@/scene/types'

const WIPE_SPEED = 80

export class RainSimulation {
  readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly droplets: HTMLCanvasElement
  private readonly dropletsCtx: CanvasRenderingContext2D
  private readonly atlas: DropAtlas
  private readonly options: RainOptions
  private readonly stamp: HTMLCanvasElement
  private readonly stampCtx: CanvasRenderingContext2D
  private drops: Drop[] = []
  private dropletBudget = 0
  private width = 1
  private height = 1
  private sceneScale = 1

  constructor() {
    this.options = { ...DEFAULT_RAIN_OPTIONS }
    this.atlas = createDropAtlas()
    this.canvas = document.createElement('canvas')
    this.droplets = document.createElement('canvas')
    this.stamp = document.createElement('canvas')
    this.stamp.width = 160
    this.stamp.height = 220
    const ctx = this.canvas.getContext('2d')
    const dropletsCtx = this.droplets.getContext('2d')
    const stampCtx = this.stamp.getContext('2d')
    if (!ctx || !dropletsCtx || !stampCtx) {
      throw new Error('Rain simulation canvas is unavailable.')
    }
    this.ctx = ctx
    this.dropletsCtx = dropletsCtx
    this.stampCtx = stampCtx
  }

  resize(width: number, height: number, dpr: number): void {
    const scaleX = this.width > 1 ? width / this.width : 1
    const scaleY = this.height > 1 ? height / this.height : 1
    const nextScale = clamp(Math.min(width, height) / SCENE_RAIN_REFERENCE, 0.52, 1.35)
    const radiusScale = this.sceneScale > 0 ? nextScale / this.sceneScale : 1
    this.width = width
    this.height = height
    this.sceneScale = nextScale
    this.applySceneScale(nextScale)
    this.canvas.width = Math.floor(width * dpr)
    this.canvas.height = Math.floor(height * dpr)
    this.droplets.width = Math.floor(width * dpr)
    this.droplets.height = Math.floor(height * dpr)
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.dropletsCtx.setTransform(dpr, 0, 0, dpr, 0, 0)

    if (scaleX !== 1 || scaleY !== 1 || radiusScale !== 1) {
      for (const drop of this.drops) {
        drop.x *= scaleX
        drop.y *= scaleY
        drop.r *= radiusScale
      }
    }
  }

  shift(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) {
      return
    }

    for (const drop of this.drops) {
      drop.x += dx
      drop.y += dy
    }

    const scaleX = this.canvas.width / this.width
    const scaleY = this.canvas.height / this.height
    this.ctx.save()
    this.ctx.setTransform(1, 0, 0, 1, 0, 0)
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.ctx.drawImage(this.droplets, dx * scaleX, dy * scaleY)
    this.dropletsCtx.save()
    this.dropletsCtx.setTransform(1, 0, 0, 1, 0, 0)
    this.dropletsCtx.clearRect(0, 0, this.droplets.width, this.droplets.height)
    this.dropletsCtx.drawImage(this.canvas, 0, 0)
    this.dropletsCtx.restore()
    this.ctx.restore()
  }

  seed(): void {
    this.drops = []
    this.dropletsCtx.clearRect(0, 0, this.width, this.height)
    const count = Math.min(22, this.options.maxDrops)
    for (let index = 0; index < count; index += 1) {
      this.drops.push(
        this.createDrop({
          x: rand(0, this.width),
          y: rand(0, this.height),
          r: rand(this.options.minR * 0.45, this.options.minR * 0.95),
        }),
      )
    }
  }

  update(
    dt: number,
    hands: readonly HandState[],
    reducedMotion: boolean,
  ): void {
    const timeScale = clamp(dt * 60, 0.35, 1.15) * (reducedMotion ? 0.4 : 1)
    this.ctx.clearRect(0, 0, this.width, this.height)
    this.updateDroplets(timeScale)
    this.wipe(hands)

    const nextDrops: Drop[] = []
    nextDrops.push(...this.spawnRain(timeScale))

    this.drops.sort((a, b) => a.y * this.width + a.x - (b.y * this.width + b.x))

    for (let index = 0; index < this.drops.length; index += 1) {
      const drop = this.drops[index]
      if (!drop || drop.killed) {
        continue
      }

      this.stepDrop(drop, timeScale)
      this.collide(drop, index, timeScale)

      if (drop.killed || drop.r <= 0.4) {
        continue
      }

      nextDrops.push(drop)
      if (drop.momentum > 0) {
        this.clearDroplets(drop.x, drop.y, drop.r * 0.42)
      }
      this.drawDrop(this.ctx, drop)
    }

    this.drops = nextDrops.slice(0, this.options.maxDrops)
  }

  private updateDroplets(timeScale: number): void {
    this.dropletsCtx.save()
    this.dropletsCtx.globalCompositeOperation = 'destination-out'
    this.dropletsCtx.fillStyle = `rgba(0,0,0,${this.options.dropletFade * timeScale})`
    this.dropletsCtx.fillRect(0, 0, this.width, this.height)
    this.dropletsCtx.restore()

    this.dropletBudget = Math.min(
      this.options.maxDropletBudget,
      this.dropletBudget + this.options.dropletsRate * timeScale,
    )
    while (this.dropletBudget >= 1) {
      this.dropletBudget -= 1
      this.drawDrop(this.dropletsCtx, {
        ...this.createDrop({
          x: rand(0, this.width),
          y: rand(0, this.height),
          r: rand(this.options.dropletsMin, this.options.dropletsMax),
        }),
      })
    }

    this.ctx.drawImage(this.droplets, 0, 0, this.width, this.height)
  }

  private spawnRain(timeScale: number): Drop[] {
    const spawned: Drop[] = []
    let count = 0
    while (
      chance(this.options.rainChance * timeScale) &&
      count < this.options.rainLimit &&
      this.drops.length + spawned.length < this.options.maxDrops
    ) {
      count += 1
      const radius = this.options.minR + Math.pow(Math.random(), 3) * (this.options.maxR - this.options.minR)
      spawned.push(
        this.createDrop({
          x: rand(0, this.width),
          y: rand(-this.height * 0.05, this.height * 0.92),
          r: radius,
          spreadX: 1.2,
          spreadY: 1.2,
          momentum: radius >= this.options.slideRadius ? 1 + rand(0.4, 1.8) : 0,
        }),
      )
    }
    return spawned
  }

  private stepDrop(drop: Drop, timeScale: number): void {
    if (drop.stuckFor > 0) {
      drop.stuckFor -= timeScale / 60
      drop.momentum *= 0.72
    } else if (
      drop.r >= this.options.slideRadius &&
      chance(((drop.r - this.options.slideRadius) / this.options.maxR) * 0.18 * timeScale)
    ) {
      drop.momentum += rand(0.4, 1.6) * (drop.r / this.options.maxR) * 3
      if (chance(0.04 * timeScale)) {
        drop.stuckFor = rand(0.08, 0.26)
      }
    }

    if (drop.r <= this.options.minR && chance(0.04 * timeScale)) {
      drop.shrink += 0.012
    }

    drop.r -= drop.shrink * timeScale
    if (drop.r <= 0.4) {
      drop.killed = true
      return
    }

    drop.lastSpawn += drop.momentum * timeScale * this.options.trailRate
    if (drop.momentum > 0.4 && drop.lastSpawn > drop.nextSpawn) {
      const trail = this.createDrop({
        x: drop.x + rand(-drop.r, drop.r) * 0.12,
        y: drop.y - drop.r * 0.05,
        r: drop.r * rand(this.options.trailMin, this.options.trailMax),
        spreadY: drop.momentum * 0.08,
        parent: drop,
      })
      this.drops.push(trail)
      drop.r *= Math.pow(0.97, timeScale)
      drop.lastSpawn = 0
      drop.nextSpawn =
        rand(this.options.minR, this.options.maxR) -
        drop.momentum * 2 +
        (this.options.maxR - drop.r)
    }

    drop.spreadX *= Math.pow(0.4, timeScale)
    drop.spreadY *= Math.pow(0.7, timeScale)

    if (drop.momentum > 0) {
      drop.y += drop.momentum * timeScale
      drop.x += drop.momentumX * timeScale
      if (drop.y > this.height + drop.r) {
        drop.killed = true
      }
    }

    drop.momentum -= Math.max(1, this.options.minR * 0.45 - drop.momentum) * 0.08 * timeScale
    if (drop.momentum < 0) {
      drop.momentum = 0
    }
    drop.momentumX *= Math.pow(0.7, timeScale)
    drop.isNew = false
  }

  private collide(drop: Drop, index: number, timeScale: number): void {
    if (drop.killed || (!drop.isNew && drop.momentum <= 0)) {
      return
    }

    const limit = Math.min(this.drops.length, index + 48)
    for (let otherIndex = index + 1; otherIndex < limit; otherIndex += 1) {
      const other = this.drops[otherIndex]
      if (
        !other ||
        other.killed ||
        other === drop ||
        drop.r <= other.r ||
        drop.parent === other ||
        other.parent === drop
      ) {
        continue
      }

      const dx = other.x - drop.x
      const dy = other.y - drop.y
      const distance = Math.hypot(dx, dy)
      const reach =
        (drop.r + other.r) * (this.options.collisionRadius + drop.momentum * 0.01 * timeScale)
      if (distance >= reach) {
        continue
      }

      const merged = Math.sqrt(drop.r * drop.r + other.r * other.r * 0.85)
      drop.r = Math.min(this.options.maxR + 6, merged)
      drop.momentumX += dx * 0.08
      drop.spreadX = 0
      drop.spreadY = 0
      drop.momentum = Math.max(other.momentum, Math.min(28, drop.momentum + drop.r * 0.06 + 0.8))
      other.killed = true
    }
  }

  private wipe(hands: readonly HandState[]): void {
    for (const hand of hands) {
      const speed = Math.hypot(hand.vx, hand.vy)
      if (speed < WIPE_SPEED) {
        continue
      }

      const figureHeight = Math.min(
        this.height * FIGURE_BODY_HEIGHT_RATIO,
        (this.width * FIGURE_MAX_WIDTH_RATIO) / 0.502,
      )
      const handHeight =
        figureHeight *
        (hand.side === 'left' ? HAND_LEFT_HEIGHT_RATIO : HAND_RIGHT_HEIGHT_RATIO)
      const radius =
        handHeight * (hand.side === 'left' ? HAND_WIPE_LEFT_RATIO : HAND_WIPE_RIGHT_RATIO)
      this.clearDroplets(hand.x, hand.y, radius)
      for (const drop of this.drops) {
        const dx = drop.x - hand.x
        const dy = drop.y - hand.y
        if (dx * dx + dy * dy < radius * radius) {
          drop.shrink += 0.18
          drop.momentum = 0
        }
      }
    }
  }

  private drawDrop(ctx: CanvasRenderingContext2D, drop: Drop): void {
    const width = Math.max(2, drop.r * 2 * (drop.spreadX + 1))
    const height = Math.max(2, drop.r * 2.35 * (drop.spreadY + 1))
    const stampWidth = Math.min(this.stamp.width, Math.ceil(width))
    const stampHeight = Math.min(this.stamp.height, Math.ceil(height))

    this.stampCtx.setTransform(1, 0, 0, 1, 0, 0)
    this.stampCtx.clearRect(0, 0, this.stamp.width, this.stamp.height)
    this.stampCtx.globalCompositeOperation = 'source-over'
    this.stampCtx.drawImage(this.atlas.color, 0, 0, stampWidth, stampHeight)
    this.stampCtx.globalCompositeOperation = 'destination-in'
    this.stampCtx.drawImage(this.atlas.alpha, 0, 0, stampWidth, stampHeight)
    this.stampCtx.globalCompositeOperation = 'source-over'

    ctx.drawImage(
      this.stamp,
      0,
      0,
      stampWidth,
      stampHeight,
      drop.x - width * 0.5,
      drop.y - height * 0.5,
      width,
      height,
    )
  }

  private clearDroplets(x: number, y: number, radius: number): void {
    this.dropletsCtx.save()
    this.dropletsCtx.globalCompositeOperation = 'destination-out'
    this.dropletsCtx.drawImage(
      this.atlas.clearBrush,
      x - radius,
      y - radius,
      radius * 2,
      radius * 2.4,
    )
    this.dropletsCtx.restore()
  }

  private applySceneScale(scale: number): void {
    this.options.minR = DEFAULT_RAIN_OPTIONS.minR * scale
    this.options.maxR = DEFAULT_RAIN_OPTIONS.maxR * scale
    this.options.dropletsMin = DEFAULT_RAIN_OPTIONS.dropletsMin * scale
    this.options.dropletsMax = DEFAULT_RAIN_OPTIONS.dropletsMax * scale
    this.options.slideRadius = DEFAULT_RAIN_OPTIONS.slideRadius * scale
  }

  private createDrop(partial: Partial<Drop> & Pick<Drop, 'x' | 'y' | 'r'>): Drop {
    return {
      spreadX: 0,
      spreadY: 0,
      momentum: 0,
      momentumX: 0,
      lastSpawn: 0,
      nextSpawn: rand(this.options.minR, this.options.maxR),
      parent: null,
      isNew: true,
      killed: false,
      shrink: 0,
      stuckFor: 0,
      ...partial,
    }
  }
}
