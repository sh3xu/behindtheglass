import {
  HAND_FOG_MS,
  HAND_FOLLOW_TAU,
  HAND_LEFT_ASPECT,
  HAND_REVEAL_TAU,
  HAND_RIGHT_ASPECT,
  HAND_ROTATE_TAU,
  HAND_SHARP_MS,
  REDUCED_HAND_FOLLOW_TAU,
  REDUCED_HAND_ROTATE_TAU,
} from '@/scene/constants'
import {
  armRevealFromPose,
  clampArmTarget,
  fingerCropFromPose,
  handRotationForPose,
  restTarget,
} from '@/scene/engine/armKinematics'
import { drawBlurredArm, drawPosedHand, handSizeFor } from '@/scene/engine/drawHandPose'
import type { FigureLayout } from '@/scene/engine/figureLayout'
import { shoulderFor } from '@/scene/engine/figureLayout'
import { clamp, damp, dampAngle } from '@/scene/math'
import type { HandSide, HandState, PointerSnapshot, SceneAssets } from '@/scene/types'

function createHand(side: HandSide, x: number, y: number): HandState {
  return {
    side,
    x,
    y,
    vx: 0,
    vy: 0,
    rotation: 0,
    armReveal: 1,
    fingerCrop: 0,
    mist: 1,
    sharpUntil: 0,
    fogStartedAt: 0,
  }
}

export class HandsLayer {
  readonly left: HandState
  readonly right: HandState
  private layout: FigureLayout | null = null
  private activeSide: HandSide = 'left'

  constructor(width: number, height: number) {
    this.left = createHand('left', width * 0.28, height * 0.32)
    this.right = createHand('right', width * 0.72, height * 0.4)
  }

  shift(dx: number, dy: number): void {
    this.left.x += dx
    this.left.y += dy
    this.right.x += dx
    this.right.y += dy
  }

  press(side: HandSide, now: number): void {
    const hand = side === 'left' ? this.left : this.right
    hand.mist = 0
    hand.sharpUntil = now + HAND_SHARP_MS
    hand.fogStartedAt = 0
  }

  update(
    dt: number,
    now: number,
    pointer: PointerSnapshot,
    layout: FigureLayout,
    _width: number,
    _height: number,
    reducedMotion: boolean,
  ): void {
    this.layout = layout
    const centerX = layout.x + layout.width * 0.5
    const band = Math.max(18, layout.width * 0.08)
    if (pointer.x < centerX - band) {
      this.activeSide = 'left'
    } else if (pointer.x > centerX + band) {
      this.activeSide = 'right'
    }
    this.updateHand(this.left, dt, now, pointer, this.activeSide, layout, reducedMotion, 0)
    this.updateHand(this.right, dt, now, pointer, this.activeSide, layout, reducedMotion, 1.7)
  }

  draw(
    ctx: CanvasRenderingContext2D,
    assets: SceneAssets,
    _width: number,
    _height: number,
  ): void {
    if (this.layout) {
      this.drawArm(ctx, this.left)
      this.drawArm(ctx, this.right)
    }
    this.drawHand(ctx, this.left, assets)
    this.drawHand(ctx, this.right, assets)
  }

  sizeFor(width: number, height: number, side: HandSide): { width: number; height: number } {
    if (this.layout) {
      return handSizeFor(this.layout, side)
    }

    const fallbackHeight = Math.min(width, height) * (side === 'left' ? 0.28 : 0.24)
    const aspect = side === 'left' ? HAND_LEFT_ASPECT : HAND_RIGHT_ASPECT
    return {
      width: fallbackHeight * aspect,
      height: fallbackHeight,
    }
  }

  private updateHand(
    hand: HandState,
    dt: number,
    now: number,
    pointer: PointerSnapshot,
    activeSide: HandSide,
    layout: FigureLayout,
    reducedMotion: boolean,
    phase: number,
  ): void {
    const size = handSizeFor(layout, hand.side)
    const rest = restTarget(hand.side, layout)
    const following = pointer.inside && activeSide === hand.side
    const drift = reducedMotion ? 0 : layout.height * 0.018
    const rawX = following
      ? pointer.x
      : rest.x + Math.sin(now * 0.00035 + phase) * drift
    const rawY = following
      ? pointer.y
      : rest.y + Math.cos(now * 0.00028 + phase) * drift * 0.7
    const shoulder = shoulderFor(layout, hand.side)
    const currentAngle = Math.atan2(hand.y - shoulder.y, hand.x - shoulder.x)
    const target = clampArmTarget(hand.side, rawX, rawY, layout, size, currentAngle)

    const followTau = reducedMotion ? REDUCED_HAND_FOLLOW_TAU : HAND_FOLLOW_TAU
    const rotateTau = reducedMotion ? REDUCED_HAND_ROTATE_TAU : HAND_ROTATE_TAU
    const nextX = damp(hand.x, target.x, followTau, dt)
    const nextY = damp(hand.y, target.y, followTau, dt)
    const settled = clampArmTarget(hand.side, nextX, nextY, layout, size, currentAngle)
    hand.vx = (settled.x - hand.x) / Math.max(dt, 0.001)
    hand.vy = (settled.y - hand.y) / Math.max(dt, 0.001)
    hand.x = settled.x
    hand.y = settled.y

    const targetRotation = handRotationForPose(
      settled.angle,
      settled.y,
      settled.distance,
      layout,
    )
    hand.rotation = dampAngle(hand.rotation, targetRotation, rotateTau, dt)
    hand.armReveal = damp(hand.armReveal, armRevealFromPose(hand.y, layout), HAND_REVEAL_TAU, dt)
    hand.fingerCrop = damp(hand.fingerCrop, fingerCropFromPose(hand.y, layout), HAND_REVEAL_TAU, dt)

    if (now < hand.sharpUntil) {
      hand.mist = 0
      return
    }

    if (hand.fogStartedAt === 0 && hand.mist < 1) {
      hand.fogStartedAt = now
    }

    if (hand.fogStartedAt > 0) {
      const fogT = clamp((now - hand.fogStartedAt) / HAND_FOG_MS, 0, 1)
      hand.mist = fogT
      if (fogT >= 1) {
        hand.fogStartedAt = 0
        hand.mist = 1
      }
    }
  }

  private drawArm(ctx: CanvasRenderingContext2D, hand: HandState): void {
    if (!this.layout) {
      return
    }
    drawBlurredArm(ctx, this.layout, hand, handSizeFor(this.layout, hand.side))
  }

  private drawHand(
    ctx: CanvasRenderingContext2D,
    hand: HandState,
    assets: SceneAssets,
  ): void {
    if (!this.layout) {
      return
    }

    const sharp = hand.side === 'left' ? assets.handLeft : assets.handRight
    const blurred = hand.side === 'left' ? assets.handLeftBlur : assets.handRightBlur
    const size = handSizeFor(this.layout, hand.side)
    const view = { width: this.layout.viewWidth, height: this.layout.viewHeight }

    if (hand.mist > 0) {
      drawPosedHand(ctx, blurred, hand, size, 0.55 + hand.mist * 0.28, view)
    }
    if (hand.mist < 1) {
      drawPosedHand(ctx, sharp, hand, size, 0.92 * (1 - hand.mist), view)
    }
  }
}
