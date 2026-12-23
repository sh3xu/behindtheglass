type Puff = {
  x: number
  y: number
  radius: number
  drift: number
  phase: number
  tone: number
}

export class SmokeField {
  private readonly ctx: CanvasRenderingContext2D
  private puffs: Puff[] = []
  private width = 1
  private height = 1
  private sprite: HTMLCanvasElement | null = null

  constructor(private readonly canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      throw new Error('Smoke canvas is unavailable.')
    }
    this.ctx = ctx
    this.resize()
  }

  resize(): void {
    const scale = 0.5
    this.width = Math.max(1, window.innerWidth)
    this.height = Math.max(1, window.innerHeight)
    this.canvas.width = Math.ceil(this.width * scale)
    this.canvas.height = Math.ceil(this.height * scale)
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0)
    this.sprite = this.createSprite()
    this.puffs = this.seed()
  }

  draw(night: number, time: number, reducedMotion: boolean): void {
    const { ctx, width, height } = this
    ctx.clearRect(0, 0, width, height)
    if (night <= 0.001 || !this.sprite) {
      return
    }

    const rise = (1 - night) * height * 1.15
    const edge = rise - height * 0.05
    const cover = ctx.createLinearGradient(0, edge, 0, edge + height * 0.7)
    cover.addColorStop(0, 'rgba(8, 8, 8, 0)')
    cover.addColorStop(0.28, `rgba(12, 12, 12, ${0.78 * Math.min(1, night * 1.6)})`)
    cover.addColorStop(1, `rgba(6, 6, 6, ${0.96 * Math.min(1, night * 1.35)})`)
    ctx.fillStyle = cover
    ctx.fillRect(0, 0, width, height)

    const motion = reducedMotion ? 0 : time
    const presence = Math.min(1, night * 1.8)
    for (const puff of this.puffs) {
      const sway = Math.sin(motion * 0.00025 * puff.drift + puff.phase) * width * 0.05
      const lift = Math.cos(motion * 0.00018 * puff.drift + puff.phase) * height * 0.035
      const x = puff.x * width + sway
      const y = puff.y * height + rise + lift
      const radius = puff.radius * Math.max(width, height) * (0.9 + night * 0.4)
      ctx.globalAlpha = presence * puff.tone
      ctx.drawImage(this.sprite, x - radius, y - radius * 0.7, radius * 2, radius * 1.4)
    }
    ctx.globalAlpha = 1

    if (night > 0.55) {
      ctx.fillStyle = `rgba(8, 8, 8, ${(night - 0.55) * 1.4})`
      ctx.fillRect(0, 0, width, height)
    }
  }

  private seed(): Puff[] {
    const puffs: Puff[] = []
    let seed = 11
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let row = 0; row < 7; row++) {
      const count = 7
      for (let column = 0; column < count; column++) {
        puffs.push({
          x: -0.12 + (column / (count - 1)) * 1.24 + (random() - 0.5) * 0.16,
          y: 0.08 + row * 0.16 + (random() - 0.5) * 0.1,
          radius: 0.16 + random() * 0.16,
          drift: 0.6 + random() * 0.9,
          phase: random() * Math.PI * 2,
          tone: 0.55 + random() * 0.4,
        })
      }
    }

    return puffs
  }

  private createSprite(): HTMLCanvasElement {
    const sprite = document.createElement('canvas')
    const size = 256
    sprite.width = size
    sprite.height = size
    const ctx = sprite.getContext('2d')
    if (!ctx) {
      return sprite
    }

    const lobes = [
      [0.5, 0.56, 0.34, 0.92],
      [0.32, 0.58, 0.26, 0.8],
      [0.68, 0.58, 0.26, 0.8],
      [0.42, 0.4, 0.24, 0.7],
      [0.62, 0.38, 0.22, 0.68],
      [0.5, 0.3, 0.18, 0.55],
    ] as const

    for (const [x, y, radius, alpha] of lobes) {
      const cx = x * size
      const cy = y * size
      const r = radius * size
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      gradient.addColorStop(0, `rgba(18, 18, 18, ${alpha})`)
      gradient.addColorStop(0.55, `rgba(34, 34, 34, ${alpha * 0.55})`)
      gradient.addColorStop(1, 'rgba(20, 20, 20, 0)')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, size, size)
    }

    const haze = ctx.createRadialGradient(size * 0.46, size * 0.42, 0, size * 0.46, size * 0.42, size * 0.28)
    haze.addColorStop(0, 'rgba(92, 92, 92, 0.28)')
    haze.addColorStop(1, 'rgba(40, 40, 40, 0)')
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, size, size)

    return sprite
  }
}
