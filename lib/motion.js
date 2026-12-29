// Planar kinematics. Angles and phases are in radians.
// These helpers have no dependency on Three.js or the renderer.
export const PI = Math.PI,
  TAU = PI * 2,
  { sin, cos, sqrt, atan2 } = Math
export const { abs, acos, asin, max, min, hypot, sign, tan, floor, ceil } = Math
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

export const floorTurn = t => Math.floor(t / TAU)

export const rotate = (p, t) => [p[0] * cos(t) - p[1] * sin(t), p[0] * sin(t) + p[1] * cos(t)]

export function phase(t, begin, end) {
  return clamp((t - begin) / (end - begin), 0, 1)
}
