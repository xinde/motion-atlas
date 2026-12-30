import { group, disc, ring, box, TAU, cos, sin, iron, steel, orange, paint } from '../solid.js'
import { rubber } from './exhibit.js'

// Unit outside radius, local axle along Z. Scale the full assembly, including
// its rim and hub, so changes of tire size keep the sidewall profile.
export function roadWheel(g, x, y, z, r = 1, width = 0.68) {
  const o = group(g, x, y, z)
  ring(o, rubber, 0, 0, 0, 1, 0.669, 0.96, 0.11)
  ring(o, steel, 0, 0, 0, 0.681, 0.554, 0.85, 0.04)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    box(o, iron, 0.359 * cos(a), 0.359 * sin(a), 0, 0.469, 0.128, 0.247).rotation.z = a
  }
  disc(o, paint, 0, 0, 0, 0.219, 0.619)
  disc(o, orange, 0, 0, 0.341, 0.156, 0.081, 12)
  o.scale.set(r, r, width)
  return o
}
