export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function lerp(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

export function damp(current: number, target: number, tau: number, dt: number): number {
  if (tau <= 0) {
    return target
  }

  const t = 1 - Math.exp(-dt / tau)
  return lerp(current, target, t)
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function rand(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

export function chance(probability: number): boolean {
  return Math.random() < probability
}

export function hypot2(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx
  const dy = ay - by
  return dx * dx + dy * dy
}

export function normalizeAngle(angle: number): number {
  let wrapped = angle
  while (wrapped > Math.PI) {
    wrapped -= Math.PI * 2
  }
  while (wrapped < -Math.PI) {
    wrapped += Math.PI * 2
  }
  return wrapped
}

export function dampAngle(
  current: number,
  target: number,
  tau: number,
  dt: number,
): number {
  const delta = normalizeAngle(target - current)
  if (tau <= 0) {
    return current + delta
  }

  const t = 1 - Math.exp(-dt / tau)
  return current + delta * t
}
