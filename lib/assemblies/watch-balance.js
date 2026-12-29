import { TAU, smooth, clamp, mod, ring, disc, pulley, steel, brass, orange } from '../solid.js'

export function impulse(t, f = 0.082) {
  const u = mod(t) / TAU
  return Math.floor(t / TAU) + smooth(clamp((u - 0.25 + f * 0.5) / f, 0, 1))
}

export function balance(g, x, y, z, r) {
  const b = pulley(g, x, y, z, r, brass, 0.136, 5)
  ring(b, steel, 0, 0, 0, r + 0.043, r - 0.067, 0.228, 0.011)
  disc(b, orange, r * 0.698, 0, 0.107, 0.049, 0.057)
  return b
}
