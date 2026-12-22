export function drawGlass(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
}

export function drawFrostedGlass(
  ctx: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  width: number,
  height: number,
): void {
  ctx.save()
  ctx.filter = 'blur(10px)'
  ctx.globalAlpha = 0.58
  ctx.drawImage(source, 0, 0, width, height)
  ctx.restore()

  ctx.save()
  ctx.globalAlpha = 1
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}
