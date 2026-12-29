import { cos, sin, sqrt, face, bore, pin, steel, brass, xy } from '../solid.js'
import { connecting } from '../linkage.js'
import { gear } from '../gears.js'

// Solve the two circle constraints and the slider guide simultaneously.
// Coordinates in this solver are (guide position, lateral displacement).
export function balance(g, center, r, L1, L2, z, extension = 0.436) {
  const links = [connecting(g, steel, L1, z), connecting(g, steel, L2, z)]
  const bar = connecting(g, brass, 2 * r, z + 0.218, 0.171, {
    holes: [
      [0, 0, bore],
      [r, 0, bore],
      [2 * r, 0, bore],
    ],
    flat: true,
  })
  for (const x of [0, 2 * r]) pin(bar, x, 0, -0.315, 0.106)
  pin(bar, r, 0, -0.103, extension, 0.104, 0)
  return {
    bar,
    links,
    solve(A, B) {
      function endpoints(a) {
        const h = r * cos(a),
          u = r * sin(a),
          Y = center + h,
          y = center - h
        return [[A[0] + sqrt(L1 ** 2 - (Y - A[1]) ** 2), Y], [B[0] + sqrt(L2 ** 2 - (y - B[1]) ** 2), y], u]
      }
      let lo = -0.96,
        hi = 0.96
      for (let i = 0; i < 32; i++) {
        const [p, q, s] = endpoints((lo + hi) / 2)
        if (p[0] - q[0] + 2 * s > 0) hi = (lo + hi) / 2
        else lo = (lo + hi) / 2
      }
      const [p, q] = endpoints((lo + hi) / 2)
      face(links[0], A, p)
      face(links[1], B, q)
      face(bar, p, q)
      return [(p[0] + q[0]) / 2, center]
    },
  }
}

export function wrist(g, c, n, m, r, z, col) {
  const wheel = gear(g, ...c, 0, n, m, col, { window: 0 })
  pin(wheel, r, 0, 0.173, z + 0.106, 0.104)
  return {
    wheel,
    step(t) {
      wheel.rotation.z = t
      return xy(...c, r, t)
    },
  }
}
