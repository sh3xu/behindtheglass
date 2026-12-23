import { IDLE_APPROACH_MS } from '@/scene/constants'
import { computeFigureLayout } from '@/scene/engine/figureLayout'
import { clamp, damp } from '@/scene/math'
import type { FigureState, SceneAssets } from '@/scene/types'

export class FigureLayer {
  readonly state: FigureState = {
    approach: 0,
    lean: 0,
    lunge: 0,
  }

  private leanTarget = 0
  private lungeTarget = 0

  update(
    dt: number,
    now: number,
    lastActiveAt: number,
    reducedMotion: boolean,
  ): void {
    if (reducedMotion) {
      this.state.approach = 0
    } else {
      const idleFor = now - lastActiveAt
      const approachTarget = idleFor > IDLE_APPROACH_MS ? 1 : 0
      this.state.approach = damp(this.state.approach, approachTarget, 2.4, dt)
    }

    this.state.lean = damp(this.state.lean, this.leanTarget, 0.45, dt)
    this.state.lunge = damp(this.state.lunge, this.lungeTarget, 0.18, dt)

    if (this.state.lean > 0.98) {
      this.leanTarget = 0
    }
    if (this.state.lunge > 0.98) {
      this.lungeTarget = 0
    }
  }

  leanIn(intensity = 1): void {
    this.leanTarget = clamp(intensity, 0.35, 1)
  }

  lunge(intensity = 1): void {
    this.lungeTarget = clamp(intensity, 0.45, 1)
  }

  draw(
    ctx: CanvasRenderingContext2D,
    assets: SceneAssets,
    width: number,
    height: number,
    offsetX = 0,
    offsetY = 0,
  ): void {
    const layout = computeFigureLayout(this.state, assets.body, width, height, offsetX, offsetY)

    ctx.save()
    ctx.globalAlpha = 0.92
    ctx.drawImage(assets.body, layout.x, layout.y, layout.width, layout.height)
    ctx.restore()
  }
}
