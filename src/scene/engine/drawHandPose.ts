import {
  HAND_EDGE_FADE_ZONE,
  HAND_LEFT_ASPECT,
  HAND_LEFT_HEIGHT_RATIO,
  HAND_LEFT_PALM_ANCHOR,
  HAND_LEFT_WRIST_RATIO,
  HAND_LIMB_MAX,
  HAND_RIGHT_ASPECT,
  HAND_RIGHT_HEIGHT_RATIO,
  HAND_RIGHT_PALM_ANCHOR,
  HAND_RIGHT_WRIST_RATIO,
  HAND_WRIST_FADE_MIN,
} from '@/scene/constants'
import type { FigureLayout, Point } from '@/scene/engine/figureLayout'
import { shoulderFor } from '@/scene/engine/figureLayout'
import {
  drawSoftMasked,
  edgeFadeAmount,
  fadeSide,
  fadeWrist,
  paintKeepMask,
} from '@/scene/engine/softFade'
import { clamp, lerp } from '@/scene/math'
import type { HandSide, HandState } from '@/scene/types'

export type ViewSize = {
  width: number
  height: number
}

export function handSizeFor(
  layout: FigureLayout,
  side: HandSide,
): { width: number; height: number } {
  const imageHeight =
    layout.height * (side === 'left' ? HAND_LEFT_HEIGHT_RATIO : HAND_RIGHT_HEIGHT_RATIO)
  const aspect = side === 'left' ? HAND_LEFT_ASPECT : HAND_RIGHT_ASPECT
  return {
    width: imageHeight * aspect,
    height: imageHeight,
  }
}

export function palmAnchorFor(side: HandSide): number {
  return side === 'left' ? HAND_LEFT_PALM_ANCHOR : HAND_RIGHT_PALM_ANCHOR
}

export function drawPosedHand(
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  pose: Pick<HandState, 'side' | 'x' | 'y' | 'rotation' | 'fingerCrop'>,
  size: { width: number; height: number },
  alpha: number,
  view: ViewSize,
): void {
  const pad = Math.ceil(size.height * 0.38)
  const bound = Math.ceil(Math.hypot(size.width, size.height) + pad * 2)
  const originX = pose.x - bound * 0.5
  const originY = pose.y - bound * 0.5
  const wristFade = lerp(HAND_WRIST_FADE_MIN, 1, pose.fingerCrop)
  const palmAnchor = palmAnchorFor(pose.side)
  const seed = pose.side === 'left' ? 1.7 : 4.2
  const zoneX = view.width * HAND_EDGE_FADE_ZONE
  const zoneY = view.height * HAND_EDGE_FADE_ZONE

  ctx.save()
  ctx.translate(originX, originY)
  ctx.globalAlpha = alpha
  drawSoftMasked(
    ctx,
    bound,
    bound,
    (local) => {
      local.translate(bound * 0.5, bound * 0.5)
      local.rotate(pose.rotation)
      local.drawImage(
        image,
        -size.width * 0.5,
        -size.height * palmAnchor,
        size.width,
        size.height,
      )
    },
    (mask, width, height) => {
      paintKeepMask(mask, width, height)
      mask.save()
      mask.translate(width * 0.5, height * 0.5)
      mask.rotate(pose.rotation)
      fadeWrist(mask, size, palmAnchor, wristFade, seed)
      mask.restore()
      fadeSide(mask, width, height, 'left', edgeFadeAmount(pose.x, zoneX), seed + 0.8)
      fadeSide(
        mask,
        width,
        height,
        'right',
        edgeFadeAmount(view.width - pose.x, zoneX),
        seed + 1.6,
      )
      fadeSide(mask, width, height, 'top', edgeFadeAmount(pose.y, zoneY), seed + 2.3)
      fadeSide(
        mask,
        width,
        height,
        'bottom',
        edgeFadeAmount(view.height - pose.y, zoneY),
        seed + 3.1,
      )
    },
  )
  ctx.restore()
}

export function drawBlurredArm(
  ctx: CanvasRenderingContext2D,
  layout: FigureLayout,
  hand: HandState,
  size: { width: number; height: number },
): void {
  if (hand.armReveal <= 0.02) {
    return
  }

  const shoulder = shoulderFor(layout, hand.side)
  const wrist = wristPoint(hand, size)
  const limb = Math.min(HAND_LIMB_MAX, hand.armReveal * HAND_LIMB_MAX)
  const start = lerpPoint(wrist, shoulder, limb)
  const reach = Math.hypot(hand.x - shoulder.x, hand.y - shoulder.y)
  const elbow = elbowPoint(hand.side, shoulder, wrist, reach, layout.height)
  const mid = lerpPoint(wrist, elbow, Math.min(1, limb * 1.4))
  const elbowWidth = Math.max(10, size.width * 0.34)
  const wristWidth = Math.max(8, size.width * 0.24)
  const fadeWidth = Math.max(12, size.width * 0.4)
  const alpha = 0.2 + hand.armReveal * 0.42
  const blur = Math.max(8, layout.height * 0.018)
  const pad = Math.ceil(size.height * 0.55)
  const minX = Math.min(start.x, mid.x, wrist.x) - pad
  const minY = Math.min(start.y, mid.y, wrist.y) - pad
  const maxX = Math.max(start.x, mid.x, wrist.x) + pad
  const maxY = Math.max(start.y, mid.y, wrist.y) + pad
  const boundW = Math.max(1, Math.ceil(maxX - minX))
  const boundH = Math.max(1, Math.ceil(maxY - minY))
  const seed = hand.side === 'left' ? 2.4 : 5.1

  ctx.save()
  ctx.translate(minX, minY)
  drawSoftMasked(
    ctx,
    boundW,
    boundH,
    (local) => {
      local.translate(-minX, -minY)
      local.filter = `blur(${blur}px)`
      local.fillStyle = `rgba(16, 14, 16, ${alpha})`
      strokeTaper(local, start, mid, fadeWidth, elbowWidth)
      strokeTaper(local, mid, wrist, elbowWidth, wristWidth)
    },
    (mask, width, height) => {
      paintKeepMask(mask, width, height)
      const fadeX = start.x - minX
      const fadeY = start.y - minY
      const side = fadeSideForPoint(fadeX, fadeY, width, height)
      fadeSide(mask, width, height, side, 0.72, seed)
    },
  )
  ctx.restore()
}

function fadeSideForPoint(
  x: number,
  y: number,
  width: number,
  height: number,
): 'top' | 'right' | 'bottom' | 'left' {
  const distances = [
    { side: 'left' as const, value: x },
    { side: 'right' as const, value: width - x },
    { side: 'top' as const, value: y },
    { side: 'bottom' as const, value: height - y },
  ]
  distances.sort((a, b) => a.value - b.value)
  return distances[0]?.side ?? 'bottom'
}

function wristPoint(
  hand: HandState,
  size: { width: number; height: number },
): Point {
  const heel =
    size.height * (hand.side === 'left' ? HAND_LEFT_WRIST_RATIO : HAND_RIGHT_WRIST_RATIO)
  return {
    x: hand.x - Math.sin(hand.rotation) * heel,
    y: hand.y + Math.cos(hand.rotation) * heel,
  }
}

function elbowPoint(
  side: HandSide,
  shoulder: Point,
  wrist: Point,
  reach: number,
  figureHeight: number,
): Point {
  const dx = wrist.x - shoulder.x
  const dy = wrist.y - shoulder.y
  const length = Math.max(1, Math.hypot(dx, dy))
  let px = -dy / length
  let py = dx / length
  if ((side === 'left' && px > 0) || (side === 'right' && px < 0)) {
    px = -px
    py = -py
  }

  const extension = clamp(reach / Math.max(figureHeight * 0.48, 1), 0, 1)
  const bend = figureHeight * (0.05 + (1 - extension) * 0.06)
  return {
    x: (shoulder.x + wrist.x) * 0.5 + px * bend,
    y: (shoulder.y + wrist.y) * 0.5 + py * bend,
  }
}

function strokeTaper(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  fromWidth: number,
  toWidth: number,
): void {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length < 1) {
    return
  }

  const nx = -dy / length
  const ny = dx / length
  ctx.beginPath()
  ctx.moveTo(from.x + nx * fromWidth * 0.5, from.y + ny * fromWidth * 0.5)
  ctx.lineTo(to.x + nx * toWidth * 0.5, to.y + ny * toWidth * 0.5)
  ctx.lineTo(to.x - nx * toWidth * 0.5, to.y - ny * toWidth * 0.5)
  ctx.lineTo(from.x - nx * fromWidth * 0.5, from.y - ny * fromWidth * 0.5)
  ctx.closePath()
  ctx.fill()
}

function lerpPoint(from: Point, to: Point, t: number): Point {
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
  }
}
