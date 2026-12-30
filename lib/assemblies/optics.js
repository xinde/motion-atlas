// Rays show where the light travels, with no mechanical contact or shadow.
import { strut, group, ball, ring, mat, bright, glass, iron } from '../solid.js'
import { visual } from '../flow.js'
export const laser = mat(0xff6115, 0.08, 0.22, { emissive: 0xe33208, emissiveIntensity: 0.74 })
export const cyan = mat(0x26d8ef, 0.12, 0.26, { emissive: 0x3bc4c9, emissiveIntensity: 0.52 })
export const ray = (g, m = laser, r = 0.016) => visual(strut(g, m, [0, 0, 0], [0, 0, 1], r, 10))

export function optic(g, x, y, z, r, w = 0.21, m = iron) {
  const o = group(g, x, y, z)
  ring(o, m, 0, 0, 0, r, r - 0.115, w, 0.013)
  ring(o, bright, 0, 0, w / 2 + 0.013, r - 0.019, r - 0.118, 0.021, 0.002)
  const lens = ball(o, glass, 0, 0, 0, r - 0.094)
  lens.scale.z = 0.386
  return o
}
