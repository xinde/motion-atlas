import {
  PI,
  arm,
  pin,
  post,
  group,
  pulley,
  box,
  guide,
  ring,
  bolt,
  dark,
  iron,
  steel,
  orange,
  paint,
} from './solid.js'

// Front arrangement. The face of the disk ends at z. An offset crankpin
// begins there and passes through moving links in the next assembly layers.
export function crankDisk(g, C, r, floor, z = 0, tip = 0.491, R = r + 0.299, m = orange) {
  post(g, ...C, floor, z - 0.929, z + 0.126)
  const p = group(g, ...C, z)
  pulley(p, 0, 0, -0.205, R, m, 0.343, 0)
  pin(p, r, 0, -0.041, tip)
  return p
}
export function linkPin(g, x, y, back, front) {
  return pin(g, x, y, back - 0.123, front + 0.129)
}
export function connecting(g, m, L, z, r = 0.171, opts = {}) {
  return arm(g, m, L, z, r, 0.147, { bush: false, ...opts })
}
export function Xguide(g, x, y, floor, z = 0, m = iron) {
  guide(g, x, y, z, 0.49, 0.261, 0.269, 'x', m, 0.094)
  box(g, paint, x, (floor + y - 0.191) / 2, z, 0.338, y - floor - 0.191, 0.333)
}
export function slider(g, y, floor, span = 3, offset = 0, z = 0, spacing = 2) {
  const b = group(g, offset, y, z)
  box(b, steel, 0, 0, 0, span, 0.219, 0.234)
  for (const i of [-1, 1]) Xguide(g, offset + spacing * i, y, floor, z)
  return b
}
export function Yguide(g, x, y, floor, z = 0, side = 1) {
  ring(g, dark, x, y, z, 0.253, 0.119, 0.409, 0.012).rotation.x = PI / 2
  const u = x + side * 0.613
  box(g, iron, (u + x) / 2 + side * 0.066, y, z, 0.519, 0.232, 0.337)
  box(g, paint, u, (floor + y + 0.115) / 2, z, 0.234, y - floor + 0.115, 0.349)
  bolt(g, u, y, z + 0.185, 0.076)
}
export function rail(g, h, x, w, z = 0.266) {
  const b = group(g, x, h, z)
  box(b, paint, 0, 0.102, 0, w, 0.204, 0.946)
  for (const i of [-1, 1]) box(b, steel, 0, 0.23, i * 0.336, w - 0.127, 0.15, 0.164)
  return b
}
