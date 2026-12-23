import {
  HAND_PRINT_MAX,
  HAND_PRINT_MS,
  HAND_TRAIL_MAX,
  HAND_TRAIL_MS,
  HAND_TRAIL_SPACING,
} from '@/scene/constants'
import { drawPosedHand } from '@/scene/engine/drawHandPose'
import type { HandsLayer } from '@/scene/engine/layers/HandsLayer'
import { clamp } from '@/scene/math'
import type { HandPrint, HandState, SceneAssets } from '@/scene/types'

export class PrintLayer {
  private prints: HandPrint[] = []
  private lastTrailX = 0
  private lastTrailY = 0
  private trailing = false

  shift(dx: number, dy: number): void {
    for (const print of this.prints) {
      print.x += dx
      print.y += dy
    }
    this.lastTrailX += dx
    this.lastTrailY += dy
  }

  stamp(hand: HandState, now: number, lifetimeMs = HAND_PRINT_MS): void {
    this.prints.push({
      side: hand.side,
      x: hand.x,
      y: hand.y,
      rotation: hand.rotation,
      fingerCrop: hand.fingerCrop,
      bornAt: now,
      lifetimeMs,
    })
    this.trim()
    this.lastTrailX = hand.x
    this.lastTrailY = hand.y
  }

  beginTrail(hand: HandState, now: number): void {
    this.trailing = true
    this.stamp(hand, now, HAND_PRINT_MS)
  }

  trail(hand: HandState, now: number): void {
    if (!this.trailing) {
      return
    }

    const distance = Math.hypot(hand.x - this.lastTrailX, hand.y - this.lastTrailY)
    if (distance < HAND_TRAIL_SPACING) {
      return
    }

    this.stamp(hand, now, HAND_TRAIL_MS)
    if (this.prints.length > HAND_TRAIL_MAX) {
      this.prints.splice(0, this.prints.length - HAND_TRAIL_MAX)
    }
  }

  endTrail(): void {
    this.trailing = false
  }

  update(now: number): void {
    this.prints = this.prints.filter((print) => now - print.bornAt < print.lifetimeMs)
  }

  draw(
    ctx: CanvasRenderingContext2D,
    assets: SceneAssets,
    hands: HandsLayer,
    width: number,
    height: number,
    now: number,
  ): void {
    for (const print of this.prints) {
      const age = (now - print.bornAt) / print.lifetimeMs
      const fade = 1 - clamp(age, 0, 1)
      const alpha = (print.lifetimeMs === HAND_TRAIL_MS ? 0.22 : 0.28) * fade
      const image = print.side === 'left' ? assets.handLeft : assets.handRight
      const size = hands.sizeFor(width, height, print.side)
      drawPosedHand(ctx, image, print, size, alpha, { width, height })
    }
  }

  private trim(): void {
    if (this.prints.length > HAND_PRINT_MAX) {
      this.prints.splice(0, this.prints.length - HAND_PRINT_MAX)
    }
  }
}
