import { group, box, dark, iron, water } from '../solid.js'
import { visual } from '../flow.js'

export function trough(g, x, y, z, L, w) {
  const p = group(g, x, y, z)
  box(p, iron, 0, -0.073, 0, L, 0.127, w + 0.205)
  for (const i of [-1, 1]) box(p, dark, 0, 0.151, (i * (w + 0.099)) / 2, L, 0.371, 0.101)
  visual(box(p, water, 0, 0.085, 0, L, 0.156, w))
  return p
}
