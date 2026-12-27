import {
  PI,
  TAU,
  cos,
  sin,
  abs,
  mat,
  group,
  box,
  ring,
  bolt,
  rodY,
  sector,
  iron,
  dark,
  bright,
  steel,
  brass,
  paint,
  orange,
} from './solid.js'

export const steam = mat(0xd58446, 0.08, 0.5, { transparent: true, opacity: 0.27, depthWrite: false })
export function sleeve(g, x, y, z, r, R, h, m = iron, cut = 2.22) {
  const p = sector(g, m, x, y, z, R - 0.009, r + 0.009, -PI / 2 + cut / 2, 1.5 * PI - cut / 2, h, 0.009)
  p.rotation.x = -PI / 2
  return p
}
// Hollow barrel, open on the viewing side. Piston centres stay in the
// interval [-stroke/2, stroke/2] measured relative to the bore centre.
export function cylinder(g, x, y, z, R, stroke, opts = {}) {
  const { hole = 0.127, bottom = false, caseMat = iron } = opts
  const p = group(g, x, y, z),
    h = stroke + 0.483
  sleeve(p, 0, 0, 0, R, R + 0.098, h, caseMat)
  for (const side of [-1, 1]) {
    if (side === 1 || bottom)
      ring(p, dark, 0, side * (h / 2 + 0.063), 0, R + 0.172, hole, 0.142, 0.017).rotation.x = -PI / 2
    else rodY(p, dark, 0, -h / 2 - 0.065, 0, R + 0.172, 0.137)
    ring(p, bright, 0, side * (h / 2 - 0.061), 0, R + 0.127, R, 0.071, 0.009).rotation.x = PI / 2
    if (side === 1 || bottom)
      ring(p, brass, 0, side * (h / 2 + 0.183), 0, hole + 0.121, hole, 0.123, 0.01).rotation.x = PI / 2
    for (let i = 0; i < 6; i++) {
      const u = (TAU * i) / 6
      const b = bolt(p, (R + 0.072) * cos(u), side * (h / 2 + 0.132), (R + 0.072) * sin(u), 0.051, true)
      if (side < 0) b.rotation.x = PI / 2
    }
  }
  return p
}
export function piston(g, x, y, z, r, length, m = orange) {
  const p = group(g, x, y, z)
  rodY(p, m, 0, 0, 0, r - 0.028, 0.307)
  for (const i of [-1, 1]) rodY(p, steel, 0, i * 0.092, 0, r - 0.012, 0.044)
  rodY(p, bright, 0, length / 2, 0, 0.103, abs(length))
  return p
}
export function mountCylinder(g, x, y, z, floor, h) {
  const L = y - h * 0.5 - 0.363 - floor
  if (L > 0.01) box(g, paint, x, floor + L / 2, z, 1.036, L, 0.934)
}
