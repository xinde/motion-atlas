import {
  T,
  PI,
  TAU,
  cos,
  sin,
  max,
  min,
  abs,
  sqrt,
  xy,
  group,
  path,
  hole,
  plate,
  ring,
  disc,
  box,
  bore,
  bolt,
  orange,
  steel,
  iron,
  brass,
  dark,
  paint,
} from './solid.js'

export function polar(fn, n = 240) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * TAU) / n
    return xy(0, 0, fn(a), a)
  })
}
// Support functions evaluated on precisely the points used to make the cam.
// A flat face or a roller can follow the same outline without cutting into it.
export function support(pts, theta) {
  const c = cos(theta),
    s = sin(theta)
  let h = -Infinity
  for (const [x, y] of pts) h = max(h, x * c + y * s)
  return h
}
export function rollerHeight(pts, t, x, r) {
  const c = cos(t),
    s = sin(t),
    R = r + 0.008
  let y = -Infinity
  for (const [u, v] of pts) {
    const d = u * c - v * s - x
    if (abs(d) < R) y = max(y, u * s + v * c + sqrt(R * R - d * d))
  }
  return y + 0.004
}
export function cam(g, x, y, z, points, m = orange, d = 0.426, { clear = bore, groove = null } = {}) {
  const p = group(g, x, y, z),
    s = path(points)
  hole(s, 0, 0, clear)
  if (groove) s.holes.push(path(groove, true))
  plate(p, m, s, 0, 0, 0, d, 0)
  ring(p, dark, 0, 0, d / 2 + 0.032, 0.246, clear, 0.066, 0.01)
  disc(p, m === orange ? dark : orange, 0.31, 0, d / 2 + 0.009, 0.051, 0.018, 20)
  return p
}
export function groovedDisk(g, x, y, z, R, points, offset, d = 0.296) {
  const p = group(g, x, y, z)
  const a = [],
    b = []
  points.forEach(([x, y], i) => {
    const [x1, y1] = points[(i + points.length - 1) % points.length],
      [x2, y2] = points[(i + 1) % points.length]
    const dist = Math.hypot(x2 - x1, y2 - y1)
    const u = (offset * (y2 - y1)) / dist,
      v = (offset * (x2 - x1)) / dist
    a.push([x + u, y - v])
    b.push([x - u, y + v])
  })
  const s = new T.Shape()
  s.absarc(0, 0, R, 0, TAU)
  s.holes.push(path(a, true))
  plate(p, iron, s, 0, 0, 0, d, 0)
  const core = path(b)
  hole(core, 0, 0, bore)
  plate(p, orange, core, 0, 0, 0, d, 0)
  ring(p, dark, 0, 0, -d / 2 - 0.086, R - 0.034, bore, 0.173, 0.011)
  return p
}
export function rockerAngle(pts, t, x, y, half) {
  let lo = -0.94,
    hi = 0.83
  for (let i = 0; i < 16; i++) {
    const a = (lo + hi) / 2
    if (y * cos(a) - x * sin(a) - half > support(pts, a + PI / 2 - t) + 0.006) lo = a
    else hi = a
  }
  return lo
}
export function lifterStand(g, x, h, floor, z = 0, off = -1.867, depth = 0.471) {
  const X = x + off
  box(g, paint, X, (floor + h + 0.218) * 0.5, z - 0.5, 0.293, h - floor + 0.218, 0.423)
  box(g, steel, (X + x) / 2, h, z - 0.39, abs(off) + 0.281, 0.286, 0.283)
  ring(g, dark, x, h, z, 0.323, 0.168, depth, 0.016).rotation.x = PI / 2
  ring(g, brass, x, h, z, 0.166, 0.117, depth + 0.05, 0.008).rotation.x = PI / 2
  bolt(g, X, h, z - 0.231, 0.096)
}
export function roller(g, x, y, z, r = 0.228) {
  const p = group(g, x, y, z)
  ring(p, steel, 0, 0, 0, r, 0.08, 0.198, 0.012)
  disc(p, dark, r * 0.636, 0, 0.104, min(0.047, r * 0.16), 0.013, 16)
  return p
}
