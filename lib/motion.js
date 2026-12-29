import { TAU, cos, sin, clamp } from './solid.js'

export const floorTurn = t => Math.floor(t / TAU)

export const rotate = (p, t) => [p[0] * cos(t) - p[1] * sin(t), p[0] * sin(t) + p[1] * cos(t)]

export function phase(t, begin, end) {
  return clamp((t - begin) / (end - begin), 0, 1)
}
