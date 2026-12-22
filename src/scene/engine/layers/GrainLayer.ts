export class GrainLayer {
  private pattern: CanvasPattern | null = null

  prepare(ctx: CanvasRenderingContext2D): void {
    if (this.pattern) {
      return
    }

    const size = 160
    const noise = document.createElement('canvas')
    noise.width = size
    noise.height = size
    const noiseCtx = noise.getContext('2d')
    if (!noiseCtx) {
      return
    }

    const image = noiseCtx.createImageData(size, size)
    for (let index = 0; index < image.data.length; index += 4) {
      const value = 210 + Math.random() * 45
      image.data[index] = value
      image.data[index + 1] = value
      image.data[index + 2] = value
      image.data[index + 3] = 28
    }
    noiseCtx.putImageData(image, 0, 0)
    this.pattern = ctx.createPattern(noise, 'repeat')
  }

  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    if (!this.pattern) {
      this.prepare(ctx)
    }

    if (!this.pattern) {
      return
    }

    ctx.save()
    ctx.globalAlpha = 0.08
    ctx.fillStyle = this.pattern
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
  }
}
