const SPRITE_SIZE = 64

export type DropAtlas = {
  alpha: HTMLCanvasElement
  color: HTMLCanvasElement
  clearBrush: HTMLCanvasElement
}

function createCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  return canvas
}

export function createDropAtlas(): DropAtlas {
  return {
    alpha: createAlphaSprite(),
    color: createColorSprite(),
    clearBrush: createClearBrush(),
  }
}

function createAlphaSprite(): HTMLCanvasElement {
  const canvas = createCanvas(SPRITE_SIZE)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return canvas
  }

  const image = ctx.createImageData(SPRITE_SIZE, SPRITE_SIZE)
  const mid = (SPRITE_SIZE - 1) * 0.5

  for (let y = 0; y < SPRITE_SIZE; y += 1) {
    for (let x = 0; x < SPRITE_SIZE; x += 1) {
      const nx = (x - mid) / mid
      const ny = (y - mid) / mid
      const dist = Math.hypot(nx, ny * 0.92)
      const edge = clamp01(1 - (dist - 0.72) / 0.28)
      const alpha = edge * edge * (3 - 2 * edge)
      const index = (y * SPRITE_SIZE + x) * 4
      image.data[index] = 255
      image.data[index + 1] = 255
      image.data[index + 2] = 255
      image.data[index + 3] = Math.round(alpha * 255)
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas
}

function createColorSprite(): HTMLCanvasElement {
  const canvas = createCanvas(SPRITE_SIZE)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return canvas
  }

  const image = ctx.createImageData(SPRITE_SIZE, SPRITE_SIZE)
  const mid = (SPRITE_SIZE - 1) * 0.5

  for (let y = 0; y < SPRITE_SIZE; y += 1) {
    for (let x = 0; x < SPRITE_SIZE; x += 1) {
      const nx = (x - mid) / mid
      const ny = (y - mid) / mid
      const dist = Math.min(1, Math.hypot(nx, ny))
      const thickness = Math.max(0, 1 - dist * dist)
      const index = (y * SPRITE_SIZE + x) * 4
      image.data[index] = Math.round((ny * 0.5 + 0.5) * 255)
      image.data[index + 1] = Math.round((nx * 0.5 + 0.5) * 255)
      image.data[index + 2] = Math.round(thickness * 255)
      image.data[index + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  return canvas
}

function createClearBrush(): HTMLCanvasElement {
  const canvas = createCanvas(128)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return canvas
  }

  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.arc(64, 64, 64, 0, Math.PI * 2)
  ctx.fill()
  return canvas
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}
