import {
  T,
  PI,
  cos,
  mesh,
  group,
  rodY,
  box,
  ring,
  turned,
  iron,
  dark,
  bright,
  steel,
  brass,
  orange,
  glass,
} from './solid.js'
import { sleeve } from './cylinder.js'

export function bandY(g, m, x, y, z, R, r, d, b = 0.012) {
  const o = ring(g, m, x, y, z, R, r, d, b)
  o.rotation.x = -PI / 2
  return o
}
// Stroke measured from the top face of the seat, along the positive y-axis.
export function checkValve(g, x, y, z, r = 0.134, R = 0.26, travel = 0.159) {
  const q = group(g, x, y, z)
  bandY(q, dark, 0, -0.042, 0, R, r, 0.084)
  bandY(q, iron, 0, -0.046, 0, 0.057, r * 0.147 + 0.009, 0.054, 0.005)
  for (const s of [-1, 1]) box(q, iron, (s * (r + 0.044)) / 2, -0.046, 0, r - 0.042, 0.038, 0.047, 0.006)
  const b = group(q)
  rodY(b, brass, 0, 0.031, 0, r + 0.029, 0.054)
  rodY(b, orange, 0, 0.067, 0, r * 0.635, 0.039)
  rodY(b, bright, 0, -0.157, 0, r * 0.147, 0.379)
  b.lift = u => (b.position.y = travel * u)
  return b
}

export function barrel(g, x, y, z, r, length) {
  const p = group(g, x, y, z)
  sleeve(p, 0, 0, 0, r, r + 0.085, length, iron, 2.431)
  bandY(p, glass, 0, 0, 0, r + 0.011, r, length, 0.002)
  for (const i of [-1, 1]) bandY(p, steel, 0, i * (length / 2 - 0.063), 0, r + 0.118, r, 0.117)
  return p
}
export function bellows(g, x, y, z, R, n = 6, m = iron) {
  const rows = []
  for (let i = 0; i <= n * 2; i++) rows.push([i / (2 * n), i % 2 ? R : R * 0.79])
  const p = turned(g, m, x, y, z, rows, R * 0.708, 48)
  p.rotation.x = -PI / 2
  return p
}
// A radial membrane pinned at the outer rim. The centre is carried by a
// flat rigid boss. Update vertex heights and normals in-place.
export function diaphragm(g, x, y, z, r, m = orange, boss = 0.138) {
  const geom = new T.RingGeometry(boss, r, 56, 14)
  geom.rotateX(-PI / 2)
  const a = geom.attributes.position,
    o = mesh(g, geom, m, x, y, z)
  const weights = []
  for (let i = 0; i < a.count; i++) {
    const u = (Math.hypot(a.getX(i), a.getZ(i)) - boss) / (r - boss)
    weights.push((1 + cos(u * PI)) / 2)
  }
  o.lift = v => {
    for (let i = 0; i < a.count; i++) a.setY(i, weights[i] * v)
    a.needsUpdate = true
    geom.computeVertexNormals()
    geom.computeBoundingBox()
    geom.computeBoundingSphere()
  }
  o.lift(0)
  return o
}
