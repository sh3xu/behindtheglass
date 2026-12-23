import { RainRefraction } from '@/scene/engine/water/RainRefraction'
import { RainSimulation } from '@/scene/engine/water/RainSimulation'
import type { HandState } from '@/scene/types'

export class WaterSimulation {
  private readonly rain = new RainSimulation()
  private readonly refraction = new RainRefraction()

  resize(prevWidth: number, prevHeight: number, width: number, height: number, dpr = 1): void {
    void prevWidth
    void prevHeight
    this.rain.resize(width, height, dpr)
    this.refraction.resize(width, height, dpr)
  }

  shift(dx: number, dy: number): void {
    this.rain.shift(dx, dy)
  }

  seed(_width: number, _height: number): void {
    this.rain.seed()
  }

  update(
    dt: number,
    _width: number,
    _height: number,
    hands: readonly HandState[],
    reducedMotion: boolean,
  ): void {
    this.rain.update(dt, hands, reducedMotion)
  }

  draw(
    ctx: CanvasRenderingContext2D,
    scene: HTMLCanvasElement,
    width: number,
    height: number,
    _dpr: number,
  ): void {
    const composed = this.refraction.render(scene, this.rain.canvas)
    if (composed) {
      ctx.drawImage(composed, 0, 0, width, height)
      return
    }

    ctx.drawImage(scene, 0, 0, width, height)
    ctx.save()
    ctx.globalAlpha = 0.55
    ctx.drawImage(this.rain.canvas, 0, 0, width, height)
    ctx.restore()
  }

  dispose(): void {
    this.refraction.dispose()
  }
}
