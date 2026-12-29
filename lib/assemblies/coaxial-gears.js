import { PI, group, ring } from '../solid.js'

// A horizontal bevel pinion sees one wheel above and one below. The lower
// member uses a right-handed local frame with its Z axis pointing down.
export function below(g) {
  const p = group(g)
  p.rotation.x = PI
  return p
}

export function bush(g, m, z0, z1, ri = 0.113, ro = 0.19) {
  return ring(g, m, 0, 0, (z0 + z1) / 2, ro, ri, z1 - z0, 0.008)
}
