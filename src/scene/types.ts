export type HandSide = 'left' | 'right'

export type SceneAssets = {
  body: HTMLImageElement
  handLeft: HTMLImageElement
  handRight: HTMLImageElement
  handLeftBlur: HTMLImageElement
  handRightBlur: HTMLImageElement
}

export type HandAssets = Pick<
  SceneAssets,
  'handLeft' | 'handRight' | 'handLeftBlur' | 'handRightBlur'
>

export type PointerSnapshot = {
  x: number
  y: number
  inside: boolean
  pressed: boolean
  lastActiveAt: number
}

export type HandState = {
  side: HandSide
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  armReveal: number
  fingerCrop: number
  mist: number
  sharpUntil: number
  fogStartedAt: number
}

export type HandPrint = {
  side: HandSide
  x: number
  y: number
  rotation: number
  fingerCrop: number
  bornAt: number
  lifetimeMs: number
}

export type FigureState = {
  approach: number
  lean: number
  lunge: number
}

export type SceneSize = {
  width: number
  height: number
  dpr: number
}
