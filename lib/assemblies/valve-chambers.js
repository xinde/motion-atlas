import { group, ring, sector, bore, bolt, dark, iron, paint, box, brass, orange } from '../solid.js'

export function fanCase(g, x, y, R, a, b, z = 0) {
  const c = group(g, x, y, z)
  sector(c, paint, 0, 0, -0.366, R + 0.134, 0.129, a - 0.065, b + 0.065, 0.099)
  sector(c, iron, 0, 0, 0, R + 0.117, R + 0.023, a - 0.065, b + 0.065, 0.621)
  ring(c, dark, 0, 0, -0.359, 0.32, bore, 0.134)
  for (const i of [a, b]) {
    const p = group(c)
    p.rotation.z = i
    sector(p, dark, 0, 0, 0, R + 0.041, 0.417, -0.029, 0.029, 0.641, 0.006)
    bolt(p, R + 0.046, 0, 0.33, 0.069)
  }
  return c
}

export function flap(g, x, y, R) {
  const p = group(g, x, y)
  ring(p, orange, 0, 0, 0, 0.227, bore, 0.577)
  box(p, orange, (R + 0.179) / 2, 0, 0, R - 0.211, 0.141, 0.523)
  box(p, brass, R - 0.064, 0, 0, 0.099, 0.227, 0.579, 0.018)
  return p
}
