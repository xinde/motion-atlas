import { TAU, sin, cos } from '../solid.js'
import { sweep } from '../helix.js'

export function bandFace(g, m, fn, start = 0, end = TAU, n = 180) {
  return sweep(
    g,
    m,
    t => {
      const a = start + (end - start) * t,
        c = cos(a),
        s = sin(a)
      return fn(a).map(([r, z]) => [r * c, r * s, z])
    },
    n
  )
}
