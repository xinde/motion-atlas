import {
  T,
  PI,
  atan2,
  cos,
  sin,
  hypot,
  min,
  mesh,
  group,
  path,
  hole,
  turned,
  ring,
  disc,
  bore,
  dark,
  orange,
  iron,
} from './solid.js'
import { profile } from './gears.js'

// Cone apex at the origin. The shaft extends along local +Z. The pitch
// circle lies at distance c from the apex and shares its generator with
// the mating cone. Teeth narrow toward the small end of the blank.
export function bevel(g, n, N, m, color = iron, beta = PI / 2, opts = {}) {
  const p = group(g),
    delta = atan2(n * sin(beta), N + n * cos(beta)),
    s = sin(delta),
    k = cos(delta)
  const r = (m * n) / 2,
    c = (r * k) / s,
    small = opts.small || 0.692,
    root = r - 1.43 * m * k,
    d = c + 1.43 * m * s
  const ringShape = path(
    profile(n, m, { width: 0.194, add: 0.787, root: 1.166, cut: opts.cut }).map(([x, y]) => {
      const u = hypot(x, y),
        t = (r + (u - r) * k) / u
      return [x * t, y * t]
    })
  )
  hole(ringShape, 0, 0, root)
  const geo = new T.ExtrudeGeometry(ringShape, { depth: 1, curveSegments: 36, bevelEnabled: false })
  const a = geo.attributes.position
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      y = a.getY(i),
      f = a.getZ(i) > 0.5 ? 1 : small
    a.setXYZ(i, f * x, f * y, f * (c - ((hypot(x, y) - r) * s) / k))
  }
  geo.computeVertexNormals()
  mesh(p, geo, color)
  turned(
    p,
    color,
    0,
    0,
    0,
    [
      [d * small, root * small],
      [d, root],
      [d + 0.064, root - 0.035],
    ],
    opts.h || bore,
    72
  )
  ring(p, dark, 0, 0, d + 0.107, r * 0.33 + 0.033, opts.h || bore, 0.087, 0.008)
  disc(
    p,
    color === orange ? dark : orange,
    0.532 * r + (r < 0.43 ? 0.116 * r : 0),
    0,
    d + 0.075,
    min(0.058, 0.094 * r),
    0.022,
    18
  )
  p.userData = { r, c, d, delta, small }
  return p
}
export function gearbox(g, x = 0, y = 0, z = 0) {
  const p = group(g, x, y, z)
  p.rotation.x = -PI / 2
  return p
}
export function lateral(g, sign = 1, angle = PI / 2) {
  const a = group(g)
  a.rotation.y = sign * angle
  return a
}
export function bevelAngle(t, n, N, sign = 1) {
  return (sign > 0 ? PI : 0) + PI / N + (((sign > 0 ? 0 : PI) - t) * n) / N
}
