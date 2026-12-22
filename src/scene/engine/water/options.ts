import type { RainOptions } from '@/scene/engine/water/types'

export const DEFAULT_RAIN_OPTIONS: RainOptions = {
  minR: 8,
  maxR: 26,
  maxDrops: 90,
  rainChance: 0.28,
  rainLimit: 1,
  dropletsRate: 2.4,
  dropletsMin: 2.8,
  dropletsMax: 4.6,
  dropletFade: 0.028,
  maxDropletBudget: 8,
  trailRate: 0.7,
  trailMin: 0.28,
  trailMax: 0.46,
  collisionRadius: 0.58,
  slideRadius: 13,
}
