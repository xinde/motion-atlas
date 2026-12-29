import { PI, group, box, strut, rodY, ring, brass, orange, dark, steel, water } from '../solid.js'
import { visual } from '../flow.js'

export function pail(g, x, r, z = 0) {
  const b = group(g, x, 0, z)
  for (const i of [-1, 1]) strut(b, steel, [0, -0.036, i * 0.058], [0, -0.298, i * r], 0.027)
  box(b, brass, 0, -0.043, 0, 0.133, 0.083, 0.186)
  ring(b, orange, 0, -0.586, 0, r, r - 0.04, 0.619, 0.006).rotation.x = -PI / 2
  for (const y of [-0.323, -0.832]) ring(b, steel, 0, y, 0, r + 0.026, r - 0.019, 0.079).rotation.x = -PI / 2
  rodY(b, dark, 0, -0.879, 0, r, 0.079)
  const cargo = visual(rodY(b, water, 0, -0.572, 0, r - 0.042, 0.481))
  return { b, cargo }
}
