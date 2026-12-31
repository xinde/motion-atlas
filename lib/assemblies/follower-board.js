import {
  group,
  disc,
  box,
  rodY,
  ring,
  pin,
  brass,
  iron,
  steel,
  teal,
  orange,
  PI,
  TAU,
  cos,
  sin,
  polygon,
} from '../solid.js'

// Front crosshead shared by positive-return and force-closed followers.
// Bearing guides are outside the swept envelope of the rear cam stack.
export function crosshead(g, half = 1.94, y = 0, z = 0.91, span = 1.65) {
  const head = group(g, 0, y, 0)
  for (const s of [-1, 1]) {
    const x = s * half
    rodY(g, steel, x, y, z, 0.061, 2 * span)
    for (const k of [-1, 1]) box(g, iron, x, y + k * (span + 0.058), z / 2, 0.203, 0.121, z + 0.146)
    ring(head, brass, x, 0, z, 0.144, 0.074, 0.32, 0.006).rotation.x = PI / 2
  }
  box(head, teal, 0, 0, z, 2 * half - 0.279, 0.149, 0.146)
  return head
}
export function journalRoll(head, y, z, r, back, top = 0.91) {
  const bearing = group(head, 0, y, z)
  ring(bearing, steel, 0, 0, 0, r, 0.065, 0.157, 0.007)
  disc(bearing, orange, 0.72 * r, 0, 0.084, 0.022, 0.012)
  pin(head, 0, y, back, top - 0.082, 0.055, 0)
  return bearing
}

// Sample the envelope of the roller, not the radius minus a constant:
// remove roller radius along the normal to its pitch curve.
export function camSide(fn, r, sign = 1, n = 280) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const x = sign * ((2 * i) / (n - 1) - 1),
      y = fn(x),
      s = (fn(x + 0.00001) - fn(x - 0.00001)) / 0.00002,
      d = (sign * r) / Math.hypot(1, s)
    pts.push([x + s * d, y - d])
  }
  return pts
}
export function diskFollower(root, fn, r, z, finish = orange) {
  const point = u => [fn(u) * cos(u), fn(u) * sin(u)]
  const pts = Array.from({ length: 480 }, (_, i) => {
    const t = (i * TAU) / 480,
      [x, y] = point(t),
      a = point(t - 0.0001),
      b = point(t + 0.0001),
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = (r + 0.006) / Math.hypot(dx, dy)
    return [x - d * dy, y + d * dx]
  })
  const disk = group(root)
  polygon(disk, finish, pts, z, 0.192, [[0, 0, 0.075]], 0)
  disc(disk, brass, 0.32, 0, z + 0.104, 0.037, 0.016)
  return disk
}
