import {
  FIGURE_BODY_HEIGHT_RATIO,
  FIGURE_LEFT_SHOULDER_X,
  FIGURE_MAX_LUNGE_HEIGHT_RATIO,
  FIGURE_MAX_LUNGE_WIDTH_RATIO,
  FIGURE_MAX_WIDTH_RATIO,
  FIGURE_RIGHT_SHOULDER_X,
  FIGURE_SHOULDER_Y,
} from '@/scene/constants'
import type { FigureState } from '@/scene/types'

export type Point = {
  x: number
  y: number
}

export type FigureLayout = {
  x: number
  y: number
  width: number
  height: number
  scale: number
  viewWidth: number
  viewHeight: number
  leftShoulder: Point
  rightShoulder: Point
}

export function figureScale(state: FigureState): number {
  return 1 + state.approach * 0.16 + state.lean * 0.12 + state.lunge * 0.28
}

export function computeFigureLayout(
  state: FigureState,
  body: { width: number; height: number },
  width: number,
  height: number,
  offsetX = 0,
  offsetY = 0,
): FigureLayout {
  const bodyAspect = body.width / Math.max(body.height, 1)
  const poseScale = figureScale(state)
  const heightFit = height * FIGURE_BODY_HEIGHT_RATIO
  const widthFit = (width * FIGURE_MAX_WIDTH_RATIO) / bodyAspect
  let drawHeight = Math.min(heightFit, widthFit) * poseScale
  let drawWidth = drawHeight * bodyAspect

  const maxHeight = height * FIGURE_MAX_LUNGE_HEIGHT_RATIO
  const maxWidth = width * FIGURE_MAX_LUNGE_WIDTH_RATIO
  if (drawHeight > maxHeight) {
    drawHeight = maxHeight
    drawWidth = drawHeight * bodyAspect
  }
  if (drawWidth > maxWidth) {
    drawWidth = maxWidth
    drawHeight = drawWidth / bodyAspect
  }

  const x = width * 0.5 - drawWidth * 0.5 + offsetX
  const restY = Math.max(height * 0.05, height * 0.46 - drawHeight * 0.5)
  const y = restY + state.approach * height * 0.03 - state.lunge * height * 0.04 + offsetY

  return {
    x,
    y,
    width: drawWidth,
    height: drawHeight,
    scale: poseScale,
    viewWidth: width,
    viewHeight: height,
    leftShoulder: {
      x: x + drawWidth * FIGURE_LEFT_SHOULDER_X,
      y: y + drawHeight * FIGURE_SHOULDER_Y,
    },
    rightShoulder: {
      x: x + drawWidth * FIGURE_RIGHT_SHOULDER_X,
      y: y + drawHeight * FIGURE_SHOULDER_Y,
    },
  }
}

export function shoulderFor(
  layout: FigureLayout,
  side: 'left' | 'right',
): Point {
  return side === 'left' ? layout.leftShoulder : layout.rightShoulder
}
