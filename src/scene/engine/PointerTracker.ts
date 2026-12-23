import type { HandSide, PointerSnapshot } from '@/scene/types'

type PointerTrackerOptions = {
  target?: HTMLElement
  onPress: (side: HandSide, x: number, y: number) => void
  onDrag: (side: HandSide, x: number, y: number) => void
  onRelease: () => void
  onActivity: () => void
}

export class PointerTracker {
  private x = 0
  private y = 0
  private inside = false
  private pressed = false
  private pressInside = false
  private lastActiveAt = performance.now()
  private attached = false
  private sideSplit = 0.5
  private readonly options: PointerTrackerOptions

  constructor(options: PointerTrackerOptions) {
    this.options = options
  }

  attach(): void {
    if (this.attached) {
      return
    }

    const bounds = this.bounds()
    this.x = bounds.width * 0.5
    this.y = bounds.height * 0.5
    window.addEventListener('pointermove', this.handleMove, { passive: true })
    window.addEventListener('pointerdown', this.handleDown)
    window.addEventListener('pointerup', this.handleUp)
    window.addEventListener('pointercancel', this.handleUp)
    window.addEventListener('keydown', this.handleKey)
    this.attached = true
  }

  dispose(): void {
    if (!this.attached) {
      return
    }

    window.removeEventListener('pointermove', this.handleMove)
    window.removeEventListener('pointerdown', this.handleDown)
    window.removeEventListener('pointerup', this.handleUp)
    window.removeEventListener('pointercancel', this.handleUp)
    window.removeEventListener('keydown', this.handleKey)
    this.attached = false
  }

  setSideSplit(ratio: number): void {
    this.sideSplit = ratio
  }

  snapshot(): PointerSnapshot {
    return {
      x: this.x,
      y: this.y,
      inside: this.inside,
      pressed: this.pressed,
      lastActiveAt: this.lastActiveAt,
    }
  }

  markActive(now = performance.now()): void {
    this.lastActiveAt = now
    this.options.onActivity()
  }

  private bounds(): { left: number; top: number; width: number; height: number } {
    if (!this.options.target) {
      return {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: window.innerHeight,
      }
    }

    const rect = this.options.target.getBoundingClientRect()
    return {
      left: rect.left,
      top: rect.top,
      width: Math.max(rect.width, 1),
      height: Math.max(rect.height, 1),
    }
  }

  private locate(event: PointerEvent): { x: number; y: number; inside: boolean; side: HandSide } {
    const bounds = this.bounds()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    return {
      x,
      y,
      inside: x >= 0 && y >= 0 && x <= bounds.width && y <= bounds.height,
      side: x < bounds.width * this.sideSplit ? 'left' : 'right',
    }
  }

  private readonly handleMove = (event: PointerEvent): void => {
    const point = this.locate(event)
    this.x = point.x
    this.y = point.y
    this.inside = point.inside
    this.markActive()

    if (this.pressed && this.pressInside) {
      this.options.onDrag(point.side, point.x, point.y)
    }
  }

  private readonly handleDown = (event: PointerEvent): void => {
    const point = this.locate(event)
    this.x = point.x
    this.y = point.y
    this.inside = point.inside
    this.pressed = true
    this.pressInside = point.inside
    this.markActive()
    if (point.inside) {
      this.options.onPress(point.side, point.x, point.y)
    }
  }

  private readonly handleUp = (): void => {
    if (!this.pressed) {
      return
    }

    const shouldRelease = this.pressInside
    this.pressed = false
    this.pressInside = false
    if (shouldRelease) {
      this.options.onRelease()
    }
  }

  private readonly handleKey = (): void => {
    this.markActive()
  }
}
