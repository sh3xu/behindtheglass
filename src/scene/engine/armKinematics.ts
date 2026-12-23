import {
  ARM_LEFT_INWARD_DOWN,
  ARM_LEFT_INWARD_UP,
  ARM_MAX_REACH_RATIO,
  ARM_MIN_REACH_RATIO,
  ARM_REVEAL_HIGH,
  ARM_REVEAL_LOW,
  ARM_RIGHT_MAX_ANGLE,
  ARM_RIGHT_MIN_ANGLE,
  FINGER_CROP_END,
  FINGER_CROP_START,
  HAND_LANE_GAP_RATIO,
  HAND_UP_CLOSE_WEIGHT,
  HAND_UP_SHOULDER_END,
  HAND_UP_SHOULDER_START,
  HAND_WRIST_FLEX,
} from '@/scene/constants'
import type { FigureLayout, Point } from '@/scene/engine/figureLayout'
import { shoulderFor } from '@/scene/engine/figureLayout'
import { clamp, normalizeAngle, smoothstep } from '@/scene/math'
import type { HandSide } from '@/scene/types'

export type ArmReach = {
  min: number
  max: number
}

export type HandSize = {
  width: number
  height: number
}

export type ClampedTarget = {
  x: number
  y: number
  angle: number
  distance: number
}

export function armReach(layout: FigureLayout): ArmReach {
  return {
    min: layout.height * ARM_MIN_REACH_RATIO,
    max: layout.height * ARM_MAX_REACH_RATIO,
  }
}

export function restTarget(side: HandSide, layout: FigureLayout): Point {
  const shoulder = shoulderFor(layout, side)
  const reach = armReach(layout)
  if (side === 'left') {
    return {
      x: shoulder.x - reach.max * 0.62,
      y: shoulder.y - reach.max * 0.38,
    }
  }

  return {
    x: shoulder.x + reach.max * 0.58,
    y: shoulder.y - reach.max * 0.14,
  }
}

export function clampArmTarget(
  side: HandSide,
  targetX: number,
  targetY: number,
  layout: FigureLayout,
  size: HandSize,
  currentAngle?: number,
): ClampedTarget {
  const shoulder = shoulderFor(layout, side)
  const posed = polarClamp(side, targetX, targetY, layout, currentAngle)
  const confined = confineToLane(side, posed.x, posed.y, layout, size)
  const dx = confined.x - shoulder.x
  const dy = confined.y - shoulder.y
  const distance = Math.hypot(dx, dy)
  const angle = clampArmAngle(
    side,
    distance < 0.001 ? posed.angle : Math.atan2(dy, dx),
    currentAngle ?? posed.angle,
  )
  const settled = confineToLane(
    side,
    shoulder.x + Math.cos(angle) * clamp(distance, armReach(layout).min, armReach(layout).max),
    shoulder.y + Math.sin(angle) * clamp(distance, armReach(layout).min, armReach(layout).max),
    layout,
    size,
  )
  const settledDx = settled.x - shoulder.x
  const settledDy = settled.y - shoulder.y
  const settledDistance = Math.hypot(settledDx, settledDy)

  return {
    x: settled.x,
    y: settled.y,
    angle: clampArmAngle(
      side,
      settledDistance < 0.001 ? angle : Math.atan2(settledDy, settledDx),
      angle,
    ),
    distance: settledDistance,
  }
}

export function clampArmAngle(side: HandSide, angle: number, currentAngle?: number): number {
  const wrapped = normalizeAngle(angle)
  if (side === 'left') {
    if (wrapped > ARM_LEFT_INWARD_UP && wrapped < ARM_LEFT_INWARD_DOWN) {
      if (currentAngle !== undefined) {
        const current = normalizeAngle(currentAngle)
        if (current <= ARM_LEFT_INWARD_UP) {
          return ARM_LEFT_INWARD_UP
        }
        if (current >= ARM_LEFT_INWARD_DOWN) {
          return ARM_LEFT_INWARD_DOWN
        }
      }
      const toUp = wrapped - ARM_LEFT_INWARD_UP
      const toDown = ARM_LEFT_INWARD_DOWN - wrapped
      return toUp < toDown ? ARM_LEFT_INWARD_UP : ARM_LEFT_INWARD_DOWN
    }
    return wrapped
  }

  return clamp(wrapped, ARM_RIGHT_MIN_ANGLE, ARM_RIGHT_MAX_ANGLE)
}

export function handRotationForArm(armAngle: number): number {
  return armAngle + Math.PI * 0.5
}

export function upwardPreference(
  handY: number,
  distance: number,
  layout: FigureLayout,
): number {
  const reach = armReach(layout)
  const shoulderY = layout.leftShoulder.y
  const high =
    1 -
    smoothstep(
      shoulderY + reach.max * HAND_UP_SHOULDER_START,
      shoulderY + reach.max * HAND_UP_SHOULDER_END,
      handY,
    )
  const closeness = 1 - smoothstep(reach.min, reach.max, distance)
  return clamp(Math.max(high, closeness * HAND_UP_CLOSE_WEIGHT), 0, 1)
}

export function handRotationForPose(
  armAngle: number,
  handY: number,
  distance: number,
  layout: FigureLayout,
): number {
  const aligned = handRotationForArm(armAngle)
  const upAmount = upwardPreference(handY, distance, layout)
  const blended = aligned + normalizeAngle(-aligned) * upAmount
  if (upAmount >= 0.5) {
    return blended
  }
  return clampWristRotation(blended, armAngle)
}

export function clampWristRotation(rotation: number, armAngle: number): number {
  const aligned = handRotationForArm(armAngle)
  const flex = clamp(normalizeAngle(rotation - aligned), -HAND_WRIST_FLEX, HAND_WRIST_FLEX)
  return aligned + flex
}

export function armRevealFromPose(handY: number, layout: FigureLayout): number {
  const reach = armReach(layout)
  const shoulderY = layout.leftShoulder.y
  const high = shoulderY - reach.max * ARM_REVEAL_HIGH
  const low = shoulderY + reach.max * ARM_REVEAL_LOW
  return 1 - smoothstep(high, low, handY)
}

export function fingerCropFromPose(handY: number, layout: FigureLayout): number {
  const reach = armReach(layout)
  const shoulderY = layout.leftShoulder.y
  const start = shoulderY + reach.max * FINGER_CROP_START
  const end = shoulderY + reach.max * FINGER_CROP_END
  return smoothstep(start, end, handY)
}

function polarClamp(
  side: HandSide,
  targetX: number,
  targetY: number,
  layout: FigureLayout,
  currentAngle?: number,
): ClampedTarget {
  const shoulder = shoulderFor(layout, side)
  const reach = armReach(layout)
  const dx = targetX - shoulder.x
  const dy = targetY - shoulder.y
  const rawDistance = Math.hypot(dx, dy)
  const fallback = restTarget(side, layout)
  const rawAngle =
    rawDistance < 0.001
      ? Math.atan2(fallback.y - shoulder.y, fallback.x - shoulder.x)
      : Math.atan2(dy, dx)
  const angle = clampArmAngle(side, rawAngle, currentAngle)
  const distance = clamp(rawDistance, reach.min, reach.max)

  return {
    x: shoulder.x + Math.cos(angle) * distance,
    y: shoulder.y + Math.sin(angle) * distance,
    angle,
    distance,
  }
}

function confineToLane(
  side: HandSide,
  x: number,
  y: number,
  layout: FigureLayout,
  size: HandSize,
): Point {
  const padX = size.width * 0.42
  const padY = size.height * 0.28
  const gap = Math.max(size.width * HAND_LANE_GAP_RATIO, layout.width * 0.08)
  const center = layout.x + layout.width * 0.5
  const screenMin = Math.min(padX, layout.viewWidth - padX)
  const screenMax = Math.max(padX, layout.viewWidth - padX)
  const minX = side === 'left' ? screenMin : clamp(center + gap, screenMin, screenMax)
  const maxX = side === 'left' ? clamp(center - gap, screenMin, screenMax) : screenMax

  return {
    x: clamp(x, Math.min(minX, maxX), Math.max(minX, maxX)),
    y: clamp(y, padY, Math.max(padY, layout.viewHeight - padY)),
  }
}
