import { clamp, lerp } from '@/scene/math'

type FadeSide = 'top' | 'right' | 'bottom' | 'left'

type Scratch = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  mask: HTMLCanvasElement
  maskCtx: CanvasRenderingContext2D
}

let scratch: Scratch | null = null

export function drawSoftMasked(
  dest: CanvasRenderingContext2D,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  mask: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
): void {
  const buffer = ensureScratch(width, height)
  buffer.ctx.setTransform(1, 0, 0, 1, 0, 0)
  buffer.ctx.globalCompositeOperation = 'source-over'
  buffer.ctx.globalAlpha = 1
  buffer.ctx.filter = 'none'
  buffer.ctx.clearRect(0, 0, width, height)
  buffer.maskCtx.setTransform(1, 0, 0, 1, 0, 0)
  buffer.maskCtx.globalCompositeOperation = 'source-over'
  buffer.maskCtx.globalAlpha = 1
  buffer.maskCtx.filter = 'none'
  buffer.maskCtx.clearRect(0, 0, width, height)

  buffer.ctx.save()
  draw(buffer.ctx)
  buffer.ctx.restore()

  buffer.maskCtx.save()
  mask(buffer.maskCtx, width, height)
  buffer.maskCtx.restore()

  buffer.ctx.save()
  buffer.ctx.setTransform(1, 0, 0, 1, 0, 0)
  buffer.ctx.globalCompositeOperation = 'destination-in'
  buffer.ctx.drawImage(buffer.mask, 0, 0)
  buffer.ctx.restore()

  dest.drawImage(buffer.canvas, 0, 0, width, height)
}

export function paintKeepMask(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, height)
}

export function fadeWrist(
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  palmAnchor: number,
  amount: number,
  seed: number,
): void {
  if (amount <= 0.01) {
    return
  }

  const wristY = size.height * (1 - palmAnchor)
  const depth = size.height * lerp(0.16, 0.52, clamp(amount, 0, 1))
  const blur = Math.max(8, size.height * 0.1)
  const left = -size.width * 0.85
  const right = size.width * 0.85
  const steps = 16

  ctx.save()
  ctx.filter = `blur(${blur}px)`
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(left, wristY + size.height * 0.35)
  ctx.lineTo(right, wristY + size.height * 0.35)
  for (let i = steps; i >= 0; i -= 1) {
    const x = lerp(right, left, i / steps)
    ctx.lineTo(x, wristY - depth + wave(i, seed) * depth * 0.3)
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function fadeSide(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  side: FadeSide,
  amount: number,
  seed: number,
): void {
  if (amount <= 0.01) {
    return
  }

  const depth = Math.max(width, height) * lerp(0.12, 0.62, clamp(amount, 0, 1))
  const blur = Math.max(10, Math.max(width, height) * 0.08)
  ctx.save()
  ctx.filter = `blur(${blur}px)`
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  traceIrregularEdge(ctx, width, height, side, depth, seed)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export function edgeFadeAmount(
  distance: number,
  zone: number,
): number {
  if (zone <= 0) {
    return 0
  }
  return clamp(1 - distance / zone, 0, 1)
}

function traceIrregularEdge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  side: FadeSide,
  depth: number,
  seed: number,
): void {
  const steps = 18
  if (side === 'bottom') {
    ctx.moveTo(0, height)
    ctx.lineTo(width, height)
    for (let i = steps; i >= 0; i -= 1) {
      const x = (width * i) / steps
      ctx.lineTo(x, height - depth + wave(i, seed) * depth * 0.28)
    }
    return
  }

  if (side === 'top') {
    ctx.moveTo(0, 0)
    ctx.lineTo(width, 0)
    for (let i = steps; i >= 0; i -= 1) {
      const x = (width * i) / steps
      ctx.lineTo(x, depth + wave(i, seed) * depth * 0.28)
    }
    return
  }

  if (side === 'left') {
    ctx.moveTo(0, 0)
    ctx.lineTo(0, height)
    for (let i = steps; i >= 0; i -= 1) {
      const y = (height * i) / steps
      ctx.lineTo(depth + wave(i, seed) * depth * 0.28, y)
    }
    return
  }

  ctx.moveTo(width, 0)
  ctx.lineTo(width, height)
  for (let i = steps; i >= 0; i -= 1) {
    const y = (height * i) / steps
    ctx.lineTo(width - depth + wave(i, seed) * depth * 0.28, y)
  }
}

function wave(index: number, seed: number): number {
  return (
    Math.sin(index * 0.92 + seed) * 0.55 +
    Math.sin(index * 1.73 + seed * 1.4) * 0.3 +
    Math.sin(index * 0.47 + seed * 0.6) * 0.15
  )
}

function ensureScratch(width: number, height: number): Scratch {
  const pixelWidth = Math.max(1, Math.ceil(width))
  const pixelHeight = Math.max(1, Math.ceil(height))
  if (!scratch) {
    const canvas = document.createElement('canvas')
    const mask = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const maskCtx = mask.getContext('2d')
    if (!ctx || !maskCtx) {
      throw new Error('Soft fade canvas is unavailable.')
    }
    scratch = { canvas, ctx, mask, maskCtx }
  }

  if (scratch.canvas.width !== pixelWidth || scratch.canvas.height !== pixelHeight) {
    scratch.canvas.width = pixelWidth
    scratch.canvas.height = pixelHeight
    scratch.mask.width = pixelWidth
    scratch.mask.height = pixelHeight
  }

  return scratch
}
