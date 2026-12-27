// X right, Y up, Z toward the observer. Depth ranges are always back to front.
import * as T from 'three'
import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  atan2,
  black,
  steel,
  iron,
  bright,
  dark,
  orange,
  paint,
  brass,
  group,
  put,
  box,
  disc,
  ring,
  plate,
  hole,
  slot,
  bolt,
  base,
  link,
} from '../parts.js'
export {
  T,
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  atan2,
  black,
  steel,
  iron,
  bright,
  dark,
  orange,
  paint,
  brass,
  group,
  put,
  box,
  disc,
  ring,
  plate,
  hole,
  slot,
  bolt,
  link,
}
export { model, range, pick, round } from './model.js'
export const { abs, acos, asin, max, min, hypot, sign, tan, floor, ceil } = Math
export const V = (...xyz) => new T.Vector3(...xyz)
export const deg = PI / 180,
  clamp = (x, a, b) => max(a, min(b, x)),
  mod = (x, b = TAU) => x - b * floor(x / b)
export const mix = (a, b, u) => a + (b - a) * u,
  smooth = u => u * u * (3 - 2 * u)
export const xy = (x, y, l, a) => [x + l * cos(a), y + l * sin(a)]
export const dist = (p, q) => hypot(p[0] - q[0], p[1] - q[1])
export const angle = (p, q) => atan2(q[1] - p[1], q[0] - p[0])
export const between = (p, q, f = 0.5) => [mix(p[0], q[0], f), mix(p[1], q[1], f)]
export function crossing(a, b, r, s, side = 1) {
  const d = dist(a, b),
    u = (r * r + d * d - s * s) / (2 * d * r)
  if (!Number.isFinite(u) || abs(u) > 1.000001) throw new Error('连杆不能闭合 ' + [d, r, s])
  return xy(...a, r, angle(a, b) + side * acos(clamp(u, -1, 1)))
}
export function place(o, p, angle = 0) {
  o.position.x = p[0]
  o.position.y = p[1]
  o.rotation.z = angle
  return o
}
export const face = (o, p, q) => place(o, p, angle(p, q))
export const mat = (color, metalness = 0.47, roughness = 0.36, opts = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...opts })
export const belt = mat(0x21292e, 0.15, 0.58),
  teal = mat(0x087f8d),
  rope = mat(0xb57731, 0.18, 0.55),
  red = mat(0xb8341a)
export const glass = mat(0x81bdd2, 0.05, 0.18, {
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
  side: T.DoubleSide,
})
export const water = mat(0x0c8aad, 0.1, 0.18, { transparent: true, opacity: 0.62, depthWrite: false })
export function mesh(g, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m)
  o.receiveShadow = o.castShadow = !m.transparent
  return put(g, o, x, y, z)
}
export function bench(g, y = -2.2, w = 7, d = 2.75, x = 0, z = 0) {
  const b = base(g, w, y, x, d)
  b.position.z = z
  b.userData.plinth = true
  g.userData.floor = y - 0.421
  return b
}
export function path(points, isHole = false) {
  const p = isHole ? new T.Path() : new T.Shape()
  p.moveTo(...points[0])
  for (const a of points.slice(1)) p.lineTo(...a)
  p.closePath()
  return p
}
export function polygon(g, m, points, z, d = 0.2, bores = [], b = 0.012) {
  const s = path(points)
  for (const [x, y, r] of bores) hole(s, x, y, r + b)
  return plate(g, m, s, 0, 0, z, d, b)
}
export function capsule(len, r, x = 0, y = 0, isHole = false) {
  const s = isHole ? new T.Path() : new T.Shape()
  s.absarc(x, y, r, PI / 2, PI * 1.5)
  s.absarc(x + len, y, r, -PI / 2, PI / 2)
  s.closePath()
  return s
}
export function arcShape(r, ri, a, b) {
  const s = new T.Shape()
  s.absarc(0, 0, r, a, b)
  if (ri) s.absarc(0, 0, ri, b, a, true)
  else s.lineTo(0, 0)
  s.closePath()
  return s
}
export function sector(g, m, x, y, z, r, ri, a, b, d = 0.2, bevel = 0.009) {
  return plate(g, m, arcShape(r, ri, a, b), x, y, z, d, bevel)
}
// The running fit is shared by the shaft, links and bosses. The socket
// head lies outside the grip range, so it cannot sweep into a moving link.
export const pinR = 0.104,
  bore = 0.116
export function pin(g, x, y, back, front, r = pinR, head = 1, m = bright) {
  if (front <= back) throw new Error('销轴长度错误')
  const p = group(g, x, y, 0)
  disc(p, m, 0, 0, (front + back) / 2, r, front - back, 28)
  if (head) {
    const s = head > 0 ? 1 : -1,
      z = s > 0 ? front : back
    disc(p, dark, 0, 0, z + s * 0.019, 1.4 * r, 0.038, 32)
    disc(p, bright, 0, 0, z + s * 0.055, 1.21 * r, 0.034, 32)
    disc(p, black, 0, 0, z + s * 0.073, 0.597 * r, 0.006, 6)
  }
  return p
}
// Fixed bearing pedestal, with a drilled axle seat and a rear retaining face.
export function post(g, x, y, baseY, back = -0.8, front = 0.27, r = pinR, w = 0.31, t = 0.36, head = 1) {
  const p = group(g, x, y, back),
    h = y - baseY
  const s = new T.Shape()
  s.moveTo(-w + 0.014, -h + 0.014)
  s.lineTo(w - 0.014, -h + 0.014)
  s.absarc(0, 0, w - 0.014, 0, PI)
  s.closePath()
  hole(s, 0, 0, w * 0.845 + 0.017)
  plate(p, iron, s, 0, 0, 0, t, 0.014)
  box(p, dark, 0, 0.065 - h, 0, w * 2 + 0.28, 0.13, t + 0.19, 0.023)
  ring(p, dark, 0, 0, 0, w * 0.845, r + 0.011, t + 0.052, 0.009)
  pin(g, x, y, back - t / 2 - 0.057, front, r, head)
  return p
}
// Lever with actual through-bores at joint centres. Move using face(arm,a,b).
export function arm(g, m, len, z, r = 0.225, d = 0.18, opts = {}) {
  const p = group(g, 0, 0, z),
    b = min(0.016, d * 0.2)
  const s = capsule(len, r - b)
  const holes = opts.holes || [
    [0, 0, bore],
    [len, 0, bore],
  ]
  for (const [x, y, h] of holes) hole(s, x, y, h + b + (opts.bush !== false && r > h + 0.08 ? 0.045 : 0))
  plate(p, m, s, 0, 0, 0, d, b)
  for (const [x, y, h] of holes)
    if (opts.bush !== false && r > h + 0.08)
      ring(p, m === orange ? dark : brass, x, y, 0, h + 0.043, h - 0.002, d + 0.028, 0.005)
  if (!opts.flat && len > r * 4.1) {
    const a = r * 1.56,
      l = len - 2 * a
    plate(p, m === orange ? brass : iron, capsule(l, r * 0.39), a, 0, d / 2 + 0.004, 0.012, 0.004)
  }
  return p
}
export function slotted(g, m, l, z, r = 0.285, d = 0.2, a = 0.5, b = l, half = 0.136, holes = [[0, 0, bore]]) {
  const p = group(g, 0, 0, z),
    s = capsule(l, r - 0.012)
  for (const [x, y, h] of holes) hole(s, x, y, h + 0.012)
  s.holes.push(capsule(b - a, half + 0.012, a, 0, true))
  plate(p, m, s, 0, 0, 0, d, 0.012)
  return p
}
export function eye(g, m, x, y, z, r = 0.25, d = 0.16, h = bore) {
  return ring(g, m, x, y, z, r, h, d, 0.01)
}
// Lightened disk. Its rim radius is exact, excluding decorative lines.
export function pulley(g, x, y, z, r, m = iron, d = 0.38, n = 6, h = bore, lip = true) {
  const p = group(g, x, y, z),
    s = new T.Shape(),
    b = min(0.018, r * 0.026)
  s.absarc(0, 0, r - b, 0, TAU)
  if (h) hole(s, 0, 0, h + b)
  if (r > 0.42 && n >= 3) {
    const rad = min(r * 0.222, r * 0.608 * sin(PI / n) * 0.79, r * 0.55 - h - 0.036)
    if (rad > 0.058)
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) * TAU) / n
        hole(s, cos(a) * r * 0.61, sin(a) * r * 0.61, rad + b)
      }
  }
  plate(p, m, s, 0, 0, 0, d, b)
  if (lip)
    for (const side of [-1, 1]) {
      ring(p, bright, 0, 0, side * (d / 2 + 0.014), r * 0.973, r * 0.895, 0.028, 0.005)
      if (h && r * 0.291 > h + 0.021)
        ring(p, dark, 0, 0, side * (d / 2 + 0.019), min(r * 0.291, h + 0.149), h, 0.038, 0.006)
    }
  if (r > 0.32)
    disc(p, m === orange ? dark : orange, r * 0.767, 0, d / 2 + 0.009, min(r * 0.065, 0.061), 0.018, 20)
  return p
}
// A rod between two arbitrary points, updated without rebuilding geometry.
const axis = V(0, 1, 0),
  delta = V()
export function strut(g, m, a, b, r = 0.064, n = 18) {
  const p = mesh(g, new T.CylinderGeometry(r, r, 1, n), m)
  p.join = (a, b) => {
    delta.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    p.position.set(...a).addScaledVector(delta, 0.5)
    p.scale.y = max(0.00001, delta.length())
    if (delta.lengthSq() > 1e-12) p.quaternion.setFromUnitVectors(axis, delta.normalize())
    return p
  }
  return p.join(a, b)
}
export function ball(g, m, x, y, z, r = 0.14) {
  return mesh(g, new T.SphereGeometry(r, 24, 14), m, x, y, z)
}
export function rodX(g, m, x, y, z, r, d) {
  const o = disc(g, m, x, y, z, r, d, 32)
  o.rotation.y = PI / 2
  return o
}
export function rodY(g, m, x, y, z, r, d) {
  const o = disc(g, m, x, y, z, r, d, 32)
  o.rotation.x = -PI / 2
  return o
}
export function tube(g, m, points, r = 0.04, round = false, closed = false) {
  const pts = points.map(p => V(...p)),
    curve = new T.CatmullRomCurve3(pts, closed, round ? 'centripetal' : 'catmullrom', 0.45)
  return mesh(g, new T.TubeGeometry(curve, max(12, points.length * (round ? 6 : 2)), r, 10, closed), m)
}
export function coil(g, m, p, q, r = 0.18, wire = 0.03, turns = 8) {
  const a = group(g),
    pts = []
  for (let i = 0; i <= turns * 16; i++)
    pts.push([r * cos((i * PI) / 8), i / (turns * 16), r * sin((i * PI) / 8)])
  tube(a, m, pts, wire)
  a.join = (p, q) => {
    delta.set(q[0] - p[0], q[1] - p[1], q[2] - p[2])
    a.position.set(...p)
    a.scale.y = max(0.001, delta.length())
    a.quaternion.setFromUnitVectors(axis, delta.normalize())
  }
  a.join(p, q)
  return a
}
// Rectangular linear bearing. Box sides surround a real longitudinal gap.
export function guide(g, x, y, z, len, h, d, axis = 'x', m = iron, t = 0.09) {
  const p = group(g, x, y, z)
  if (axis === 'y') p.rotation.z = PI / 2
  for (const s of [-1, 1]) {
    box(p, m, 0, (s * (h + t)) / 2, 0, len, t, d + 2 * t, 0.015)
    box(p, m, 0, 0, (s * (d + t)) / 2, len, h, t, 0.014)
  }
  return p
}
export function tag(name, o, x = 0, y = 0, z = 0.1, dx = 1, dy = -1) {
  return [name, o, x, y, z, dx, dy]
}

// Axial section [z, radius] from back to front, with a through-bore.
export function turned(g, m, x, y, z, section, h = bore, n = 64) {
  const points = [[section[0][0], h], ...section, [section.at(-1)[0], h], [section[0][0], h]]
  const geo = new T.LatheGeometry(
    points.map(([a, b]) => new T.Vector2(b, a)),
    n
  )
  geo.rotateX(PI / 2)
  return mesh(g, geo, m, x, y, z)
}

// Rounded offset of an open centreline, suitable for through slots.
export function slotPath(points, r) {
  const angles = points.map((p, i) =>
    angle(points[Math.max(0, i - 1)], points[Math.min(i + 1, points.length - 1)])
  )
  const pts = []
  for (const s of [1, -1]) {
    for (let j = 0; j < points.length; j++) {
      const i = s === 1 ? j : points.length - 1 - j
      pts.push(xy(...points[i], r, angles[i] + (s * PI) / 2))
      if (j === points.length - 1)
        for (let k = 1; k < 16; k++) pts.push(xy(...points[i], r, angles[i] + (s * PI) / 2 - (PI * k) / 16))
    }
  }
  return path(pts, true)
}
