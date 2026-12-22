export type Drop = {
  x: number
  y: number
  r: number
  spreadX: number
  spreadY: number
  momentum: number
  momentumX: number
  lastSpawn: number
  nextSpawn: number
  parent: Drop | null
  isNew: boolean
  killed: boolean
  shrink: number
  stuckFor: number
}

export type RainOptions = {
  minR: number
  maxR: number
  maxDrops: number
  rainChance: number
  rainLimit: number
  dropletsRate: number
  dropletsMin: number
  dropletsMax: number
  dropletFade: number
  maxDropletBudget: number
  trailRate: number
  trailMin: number
  trailMax: number
  collisionRadius: number
  slideRadius: number
}
